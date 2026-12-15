-- ReneweA database schema and access rules.
-- Run the whole file in Supabase → SQL Editor. It is safe to run again: it
-- never deletes rows and never resets your figures.
--
-- Access model
--   Visitors: read the headline figures, send a volunteer or initiative form.
--   Admins:   everything. An admin is a Supabase Auth user listed in `admins`.

-- 1. Tables ------------------------------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  city text not null,
  skills text,
  availability text,
  message text,
  "appliedRole" text default 'General Volunteer',
  status text default 'Pending Review',
  "createdAt" timestamptz default now()
);
alter table public.volunteers add column if not exists message text;
alter table public.volunteers add column if not exists "appliedRole" text default 'General Volunteer';
alter table public.volunteers add column if not exists status text default 'Pending Review';
alter table public.volunteers add column if not exists "createdAt" timestamptz default now();

create table if not exists public.initiatives (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  city text not null,
  category text not null,
  message text,
  status text not null default 'New',
  "createdAt" timestamptz default now()
);
alter table public.initiatives add column if not exists status text not null default 'New';
alter table public.initiatives add column if not exists "createdAt" timestamptz default now();

-- Replaced by impact_metrics.
drop view if exists public.metrics;

create table if not exists public.impact_metrics (
  id text primary key,
  "currentKg" numeric not null default 0,
  "targetKg" numeric not null default 10000,
  "volunteersCount" integer not null default 0,
  "eventsCount" integer not null default 0,
  "communitiesCount" integer not null default 0,
  "schoolsCount" integer not null default 0,
  updated_at timestamptz default now()
);
alter table public.impact_metrics add column if not exists "schoolsCount" integer not null default 0;
alter table public.impact_metrics add column if not exists updated_at timestamptz default now();
alter table public.impact_metrics alter column "currentKg" type numeric;
alter table public.impact_metrics alter column "targetKg" type numeric;

insert into public.impact_metrics
  (id, "currentKg", "targetKg", "volunteersCount", "eventsCount", "communitiesCount", "schoolsCount")
values ('system_metrics', 7450, 10000, 524, 112, 4, 3)
on conflict (id) do nothing;

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  collected_on date not null default current_date,
  material text not null check (material in ('Plastic', 'Paper', 'Metal', 'Glass', 'E-waste', 'Organic')),
  kg numeric not null check (kg > 0 and kg <= 100000),
  source text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  description text not null,
  value text,
  "createdAt" timestamptz default now()
);
alter table public.logs add column if not exists "createdAt" timestamptz default now();
-- Older versions stored a clock time with no date in a required text column.
alter table public.logs add column if not exists timestamp text;
alter table public.logs alter column timestamp drop not null;

-- 2. Who is an admin ---------------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 3. Things the database keeps up to date by itself --------------------------

create or replace function public.on_collection_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  delta numeric := 0;
begin
  if tg_op in ('INSERT', 'UPDATE') then delta := delta + new.kg; end if;
  if tg_op in ('UPDATE', 'DELETE') then delta := delta - old.kg; end if;
  update public.impact_metrics
    set "currentKg" = greatest("currentKg" + delta, 0), updated_at = now()
    where id = 'system_metrics';
  if tg_op = 'INSERT' then
    insert into public.logs (type, description, value)
      values ('collection', 'Collection logged: ' || new.material, new.kg || ' kg');
  elsif tg_op = 'DELETE' then
    insert into public.logs (type, description, value)
      values ('collection', 'Collection removed: ' || old.material, '-' || old.kg || ' kg');
  end if;
  return null;
end $$;
drop trigger if exists collection_change on public.collections;
create trigger collection_change after insert or update or delete on public.collections
  for each row execute function public.on_collection_change();

-- The public volunteer figure counts approved volunteers, not applications.
create or replace function public.on_volunteer_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  was boolean := tg_op <> 'INSERT' and old.status = 'Approved';
  is_now boolean := tg_op <> 'DELETE' and new.status = 'Approved';
begin
  if was <> is_now then
    update public.impact_metrics
      set "volunteersCount" = greatest("volunteersCount" + case when is_now then 1 else -1 end, 0), updated_at = now()
      where id = 'system_metrics';
  end if;
  if tg_op = 'INSERT' then
    insert into public.logs (type, description)
      values ('volunteer', new.name || ' applied to volunteer in ' || new.city);
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.logs (type, description, value)
      values ('volunteer', new.name || ' moved to ' || new.status, new.status);
  end if;
  return null;
end $$;
drop trigger if exists volunteer_change on public.volunteers;
create trigger volunteer_change after insert or update or delete on public.volunteers
  for each row execute function public.on_volunteer_change();

create or replace function public.on_initiative_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.logs (type, description)
    values ('initiative', new.name || ' registered an initiative in ' || new.city);
  return null;
end $$;
drop trigger if exists initiative_insert on public.initiatives;
create trigger initiative_insert after insert on public.initiatives
  for each row execute function public.on_initiative_insert();

-- 4. Access rules ------------------------------------------------------------

alter table public.admins enable row level security;
alter table public.volunteers enable row level security;
alter table public.initiatives enable row level security;
alter table public.impact_metrics enable row level security;
alter table public.collections enable row level security;
alter table public.logs enable row level security;

-- Start from a clean slate so only the policies below apply.
do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('admins', 'volunteers', 'initiatives', 'impact_metrics', 'collections', 'logs')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy "Anyone can read the headline figures" on public.impact_metrics
  for select to anon, authenticated using (true);
create policy "Admins manage figures" on public.impact_metrics
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can apply to volunteer" on public.volunteers
  for insert to anon, authenticated with check (
    status = 'Pending Review'
    and char_length(name) between 2 and 120
    and char_length(email) between 5 and 200 and position('@' in email) > 1
    and char_length(phone) between 7 and 30
    and char_length(city) between 2 and 120
    and char_length(coalesce(skills, '')) <= 500
    and char_length(coalesce(availability, '')) <= 100
    and char_length(coalesce("appliedRole", '')) <= 100
    and char_length(coalesce(message, '')) <= 2000
  );
create policy "Admins manage volunteers" on public.volunteers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can register an initiative" on public.initiatives
  for insert to anon, authenticated with check (
    status = 'New'
    and char_length(name) between 2 and 160
    and char_length(email) between 5 and 200 and position('@' in email) > 1
    and char_length(phone) between 7 and 30
    and char_length(city) between 2 and 120
    and char_length(category) between 2 and 100
    and char_length(coalesce(message, '')) <= 2000
  );
create policy "Admins manage initiatives" on public.initiatives
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage collections" on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins read the activity log" on public.logs
  for select to authenticated using (public.is_admin());
create policy "Admins add to the activity log" on public.logs
  for insert to authenticated with check (public.is_admin());

grant select on public.impact_metrics to anon, authenticated;
grant insert on public.volunteers, public.initiatives to anon, authenticated;
grant select, insert, update, delete on
  public.volunteers, public.initiatives, public.impact_metrics, public.collections to authenticated;
grant select, insert on public.logs to authenticated;

-- 5. Live updates ------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array['impact_metrics', 'volunteers', 'initiatives', 'collections', 'logs'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object or undefined_object then null;
    end;
  end loop;
end $$;
