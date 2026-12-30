-- ============================================================================
-- VitalCare Pharmacy — Supabase PostgreSQL + Storage Schema
-- Uses dedicated pharmacy_* tables and pharmacy-media bucket so it never
-- collides with other projects sharing the same Supabase database.
-- Run this entire script ONCE in Supabase Dashboard -> SQL Editor -> New Query.
-- Safe to re-run (idempotent).
-- ============================================================================

-- 1. Tables
create table if not exists public.pharmacy_settings (
  id text primary key default 'default',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.pharmacy_services (
  id text primary key,
  title text not null,
  icon text not null default 'Pill',
  accent text not null default 'emerald',
  badge text not null default '',
  description text not null default '',
  enquiry_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.pharmacy_products (
  id text primary key,
  name text not null,
  category text not null,
  badge text not null default '',
  short_description text not null default '',
  image_key text not null default 'vitamins',
  custom_image text not null default '',
  enquiry_prompt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.pharmacy_testimonials (
  id text primary key,
  is_sample boolean not null default false,
  name text not null,
  role text not null default '',
  rating integer not null default 5,
  service_tag text not null default '',
  quote text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.pharmacy_enquiries (
  id text primary key,
  full_name text not null,
  phone text not null,
  email text not null default '',
  subject text not null default '',
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- 2. Enable Row Level Security (RLS)
alter table public.pharmacy_settings enable row level security;
alter table public.pharmacy_services enable row level security;
alter table public.pharmacy_products enable row level security;
alter table public.pharmacy_testimonials enable row level security;
alter table public.pharmacy_enquiries enable row level security;

-- 3. Public Read + Authenticated Admin Write Policies
drop policy if exists "Public read pharmacy_settings" on public.pharmacy_settings;
create policy "Public read pharmacy_settings"
  on public.pharmacy_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write pharmacy_settings" on public.pharmacy_settings;
create policy "Admin write pharmacy_settings"
  on public.pharmacy_settings for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Public read pharmacy_services" on public.pharmacy_services;
create policy "Public read pharmacy_services"
  on public.pharmacy_services for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write pharmacy_services" on public.pharmacy_services;
create policy "Admin write pharmacy_services"
  on public.pharmacy_services for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Public read pharmacy_products" on public.pharmacy_products;
create policy "Public read pharmacy_products"
  on public.pharmacy_products for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write pharmacy_products" on public.pharmacy_products;
create policy "Admin write pharmacy_products"
  on public.pharmacy_products for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Public read pharmacy_testimonials" on public.pharmacy_testimonials;
create policy "Public read pharmacy_testimonials"
  on public.pharmacy_testimonials for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write pharmacy_testimonials" on public.pharmacy_testimonials;
create policy "Admin write pharmacy_testimonials"
  on public.pharmacy_testimonials for all
  to authenticated
  using (true)
  with check (true);

-- Enquiries: visitors can insert, only authenticated Admin can read/update/delete
drop policy if exists "Public insert pharmacy_enquiries" on public.pharmacy_enquiries;
create policy "Public insert pharmacy_enquiries"
  on public.pharmacy_enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin read pharmacy_enquiries" on public.pharmacy_enquiries;
create policy "Admin read pharmacy_enquiries"
  on public.pharmacy_enquiries for select
  to authenticated
  using (true);

drop policy if exists "Admin update pharmacy_enquiries" on public.pharmacy_enquiries;
create policy "Admin update pharmacy_enquiries"
  on public.pharmacy_enquiries for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin delete pharmacy_enquiries" on public.pharmacy_enquiries;
create policy "Admin delete pharmacy_enquiries"
  on public.pharmacy_enquiries for delete
  to authenticated
  using (true);

-- 4. Storage Bucket for Pharmacy Photos (Hero, About, Logo, Products)
insert into storage.buckets (id, name, public)
values ('pharmacy-media', 'pharmacy-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read pharmacy-media" on storage.objects;
create policy "Public read pharmacy-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'pharmacy-media');

drop policy if exists "Admin upload pharmacy-media" on storage.objects;
create policy "Admin upload pharmacy-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'pharmacy-media');

drop policy if exists "Admin update pharmacy-media" on storage.objects;
create policy "Admin update pharmacy-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'pharmacy-media')
  with check (bucket_id = 'pharmacy-media');

drop policy if exists "Admin delete pharmacy-media" on storage.objects;
create policy "Admin delete pharmacy-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'pharmacy-media');

-- 5. Enable Realtime Sync across all open devices
do $$
begin
  alter publication supabase_realtime add table public.pharmacy_settings;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pharmacy_services;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pharmacy_products;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pharmacy_testimonials;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pharmacy_enquiries;
exception when duplicate_object then null;
end $$;

-- 6. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
