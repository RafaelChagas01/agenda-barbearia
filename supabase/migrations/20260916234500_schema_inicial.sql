create extension if not exists btree_gist with schema extensions;

create type public.appointment_status as enum ('confirmado', 'concluido', 'cancelado');

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 40),
  phone text check (phone ~ '^[0-9]{10,11}$'),
  address text check (char_length(address) <= 120),
  opens_at time not null default '09:00',
  closes_at time not null default '19:00',
  workdays smallint[] not null default '{2,3,4,5,6}',
  slot_minutes smallint not null default 30 check (slot_minutes in (15, 20, 30, 45, 60)),
  created_at timestamptz not null default now(),
  check (opens_at < closes_at),
  check (workdays <@ '{0,1,2,3,4,5,6}'::smallint[] and cardinality(workdays) between 1 and 7)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 50),
  duration_minutes smallint not null check (duration_minutes between 10 and 240),
  price_cents integer not null check (price_cents between 0 and 1000000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index services_shop_idx on public.services (shop_id);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete restrict,
  customer_name text not null check (char_length(customer_name) between 2 and 60),
  customer_phone text not null check (customer_phone ~ '^[0-9]{10,11}$'),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'confirmado',
  created_at timestamptz not null default now(),
  check (starts_at < ends_at),
  -- dois horarios ativos nao podem se sobrepor na mesma barbearia
  constraint appointments_no_overlap exclude using gist (
    shop_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelado')
);

create index appointments_shop_start_idx on public.appointments (shop_id, starts_at);
create index appointments_service_idx on public.appointments (service_id);

alter table public.shops enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;

-- barbearia: dados publicos pra pagina de agendamento, escrita so pelo dono
create policy "shops visiveis para todos" on public.shops
  for select to anon, authenticated using (true);

create policy "dono cria a propria barbearia" on public.shops
  for insert to authenticated with check (owner_id = (select auth.uid()));

create policy "dono edita a propria barbearia" on public.shops
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- servicos: ativos sao publicos, dono gerencia os seus
create policy "servicos ativos visiveis" on public.services
  for select to anon, authenticated
  using (active or shop_id in (select id from public.shops where owner_id = (select auth.uid())));

create policy "dono cria servicos" on public.services
  for insert to authenticated
  with check (shop_id in (select id from public.shops where owner_id = (select auth.uid())));

create policy "dono edita servicos" on public.services
  for update to authenticated
  using (shop_id in (select id from public.shops where owner_id = (select auth.uid())))
  with check (shop_id in (select id from public.shops where owner_id = (select auth.uid())));

create policy "dono apaga servicos" on public.services
  for delete to authenticated
  using (shop_id in (select id from public.shops where owner_id = (select auth.uid())));

-- agendamentos: so o dono le e altera. Cliente agenda pela funcao book_appointment
create policy "dono ve agendamentos" on public.appointments
  for select to authenticated
  using (shop_id in (select id from public.shops where owner_id = (select auth.uid())));

create policy "dono altera agendamentos" on public.appointments
  for update to authenticated
  using (shop_id in (select id from public.shops where owner_id = (select auth.uid())))
  with check (shop_id in (select id from public.shops where owner_id = (select auth.uid())));

revoke insert, update, delete on public.shops from anon;
revoke insert, update, delete on public.services from anon;
revoke all on public.appointments from anon;
