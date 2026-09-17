-- dados da demonstracao. O usuario demo e criado a parte (ver README), a senha nao fica no repositorio.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.demo_account (
  id boolean primary key default true check (id),
  user_id uuid not null,
  password_hash text not null
);

-- recria os dados da conta demo com datas relativas a hoje
create or replace function private.reset_demo()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_hash text;
  v_shop uuid;
  v_corte uuid;
  v_barba uuid;
  v_combo uuid;
  v_pezinho uuid;
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_day date;
  r record;
begin
  select user_id, password_hash into v_user, v_hash from private.demo_account;
  if v_user is null then
    return;
  end if;

  -- desfaz troca de senha ou email feita por visitante
  update auth.users set encrypted_password = v_hash, email = 'demo@agenda-barbearia.app' where id = v_user;

  delete from public.shops where owner_id = v_user;

  insert into public.shops (owner_id, name, slug, phone, address, opens_at, closes_at, workdays, slot_minutes)
  values (v_user, 'Barbearia Navalha', 'navalha', '3134567890', 'Rua dos Timbiras, 2210, Lourdes, Belo Horizonte', '09:00', '19:00', '{2,3,4,5,6}', 30)
  returning id into v_shop;

  insert into public.services (shop_id, name, duration_minutes, price_cents) values (v_shop, 'Corte', 30, 5000) returning id into v_corte;
  insert into public.services (shop_id, name, duration_minutes, price_cents) values (v_shop, 'Barba', 30, 4000) returning id into v_barba;
  insert into public.services (shop_id, name, duration_minutes, price_cents) values (v_shop, 'Corte e barba', 60, 8000) returning id into v_combo;
  insert into public.services (shop_id, name, duration_minutes, price_cents) values (v_shop, 'Pezinho', 15, 2000) returning id into v_pezinho;
  insert into public.services (shop_id, name, duration_minutes, price_cents, active) values (v_shop, 'Relaxamento', 60, 9000, false);

  for r in
    select * from (values
      (0, '09:30'::time, 'corte', 'Diego Almeida', '31988120455'),
      (0, '10:00', 'combo', 'Paulo Henrique Rocha', '31991554020'),
      (0, '14:00', 'barba', 'Renato Siqueira', '31987302211'),
      (0, '16:30', 'corte', 'Lucas Fonseca', '31999214783'),
      (1, '09:00', 'combo', 'Márcio Tavares', '31986604412'),
      (1, '11:00', 'corte', 'Igor Batista', '31991207730'),
      (1, '15:00', 'pezinho', 'Caio Mendonça', '31984450918'),
      (2, '10:30', 'barba', 'Thiago Lemos', '31993318845'),
      (2, '17:00', 'combo', 'André Coutinho', '31988871203'),
      (3, '09:30', 'corte', 'Vinícius Prado', '31992044176'),
      (4, '13:00', 'corte', 'Fábio Guimarães', '31985536120')
    ) as t(day_offset, local_time, kind, customer, phone)
  loop
    -- pula domingo e segunda, que a barbearia nao abre
    v_day := v_today + r.day_offset;
    while extract(dow from v_day) in (0, 1) loop
      v_day := v_day + 1;
    end loop;

    insert into public.appointments (shop_id, service_id, customer_name, customer_phone, starts_at, ends_at, status)
    select v_shop, s.id, r.customer, r.phone,
           (v_day + r.local_time) at time zone 'America/Sao_Paulo',
           (v_day + r.local_time) at time zone 'America/Sao_Paulo' + make_interval(mins => s.duration_minutes),
           'confirmado'
    from public.services s
    where s.id = case r.kind when 'corte' then v_corte when 'barba' then v_barba when 'combo' then v_combo else v_pezinho end
    on conflict do nothing;
  end loop;

  -- um atendimento passado ja concluido e um cancelado, pra mostrar os status
  insert into public.appointments (shop_id, service_id, customer_name, customer_phone, starts_at, ends_at, status)
  values
    (v_shop, v_corte, 'Gustavo Pimenta', '31990017365', (v_today - 1 + '15:00'::time) at time zone 'America/Sao_Paulo', (v_today - 1 + '15:30'::time) at time zone 'America/Sao_Paulo', 'concluido'),
    (v_shop, v_barba, 'Rodrigo Assis', '31987765102', (v_today - 1 + '17:00'::time) at time zone 'America/Sao_Paulo', (v_today - 1 + '17:30'::time) at time zone 'America/Sao_Paulo', 'cancelado');
end;
$$;

revoke all on function private.reset_demo() from public, anon, authenticated;

create extension if not exists pg_cron;

-- todo dia as 3h de Brasilia
select cron.schedule('reset-demo', '0 6 * * *', $$select private.reset_demo()$$);
