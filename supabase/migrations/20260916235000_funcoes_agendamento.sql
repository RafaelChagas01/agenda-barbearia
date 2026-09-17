-- permissao de update por coluna: dono nao troca owner_id, e nos agendamentos so muda o status
revoke update on public.shops from authenticated;
grant update (name, slug, phone, address, opens_at, closes_at, workdays, slot_minutes) on public.shops to authenticated;

revoke update on public.services from authenticated;
grant update (name, duration_minutes, price_cents, active) on public.services to authenticated;

revoke update on public.appointments from authenticated;
grant update (status) on public.appointments to authenticated;

-- horarios livres de um servico num dia (horario de Brasilia)
create or replace function public.available_slots(p_slug text, p_service_id uuid, p_day date)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_shop public.shops;
  v_duration interval;
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  select * into v_shop from public.shops where slug = p_slug;
  if not found then
    return;
  end if;

  select make_interval(mins => s.duration_minutes) into v_duration
  from public.services s
  where s.id = p_service_id and s.shop_id = v_shop.id and s.active;
  if not found then
    return;
  end if;

  if p_day < v_today or p_day > v_today + 60 then
    return;
  end if;
  if not (extract(dow from p_day)::smallint = any (v_shop.workdays)) then
    return;
  end if;

  return query
  select slot
  from (
    select (local_start at time zone 'America/Sao_Paulo') as slot
    from generate_series(
      p_day + v_shop.opens_at,
      p_day + v_shop.closes_at - v_duration,
      make_interval(mins => v_shop.slot_minutes)
    ) as local_start
  ) candidates
  where slot > now() + interval '30 minutes'
    and not exists (
      select 1 from public.appointments a
      where a.shop_id = v_shop.id
        and a.status <> 'cancelado'
        and tstzrange(a.starts_at, a.ends_at) && tstzrange(slot, slot + v_duration)
    )
  order by slot;
end;
$$;

create or replace function public.book_appointment(
  p_slug text,
  p_service_id uuid,
  p_starts_at timestamptz,
  p_name text,
  p_phone text
)
returns table (appointment_id uuid, starts_at timestamptz, service_name text, shop_name text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_shop public.shops;
  v_service public.services;
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_day date := (p_starts_at at time zone 'America/Sao_Paulo')::date;
  v_id uuid;
begin
  select * into v_shop from public.shops where slug = p_slug;
  if not found then
    raise exception 'barbearia_nao_encontrada';
  end if;

  select * into v_service from public.services where id = p_service_id and shop_id = v_shop.id and active;
  if not found then
    raise exception 'servico_invalido';
  end if;

  if char_length(v_name) not between 2 and 60 or v_name !~ '^[[:alpha:] .''-]+$' then
    raise exception 'nome_invalido';
  end if;
  if v_phone !~ '^[0-9]{10,11}$' then
    raise exception 'telefone_invalido';
  end if;

  if not exists (select 1 from public.available_slots(p_slug, p_service_id, v_day) as slot where slot = p_starts_at) then
    raise exception 'horario_indisponivel';
  end if;

  -- evita que um mesmo numero lote a agenda
  if (select count(*) from public.appointments a
      where a.shop_id = v_shop.id and a.customer_phone = v_phone
        and a.status = 'confirmado' and a.starts_at > now()) >= 3 then
    raise exception 'limite_por_telefone';
  end if;

  if (select count(*) from public.appointments a
      where a.shop_id = v_shop.id and a.created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'muitas_tentativas';
  end if;

  begin
    insert into public.appointments (shop_id, service_id, customer_name, customer_phone, starts_at, ends_at)
    values (v_shop.id, v_service.id, v_name, v_phone, p_starts_at, p_starts_at + make_interval(mins => v_service.duration_minutes))
    returning id into v_id;
  exception when exclusion_violation then
    raise exception 'horario_indisponivel';
  end;

  return query select v_id, p_starts_at, v_service.name, v_shop.name;
end;
$$;

revoke all on function public.available_slots(text, uuid, date) from public;
revoke all on function public.book_appointment(text, uuid, timestamptz, text, text) from public;
grant execute on function public.available_slots(text, uuid, date) to anon, authenticated;
grant execute on function public.book_appointment(text, uuid, timestamptz, text, text) to anon, authenticated;
