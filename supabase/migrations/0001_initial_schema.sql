-- Midhula Farm Hut: initial database schema (phase 2, full website)
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this
-- file -> Run. (Or, with the Supabase CLI linked to the project: supabase db push)
--
-- After running it, create the admin login:
--   1. Authentication -> Sign In / Providers: turn off "Allow new users to sign up"
--   2. Authentication -> Users -> Add user (owner's email and password), copy the UID
--   3. Run: insert into profiles (id, role) values ('PASTE-UID-HERE', 'admin');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Groups such as guppies, swordtails, fish food
create table categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ml text,
  slug text unique not null,
  image_path text,
  sort_order int not null default 0
);

-- One row per fish or product
create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name_en text not null,
  name_ml text,
  slug text unique not null,
  description_en text,
  description_ml text,
  price_inr numeric,
  price_unit text,                       -- e.g. 'per pair', 'per pack'
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'low_stock', 'out_of_stock')),
  is_featured boolean not null default false,  -- shown on the homepage
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Several photos per product (files live in the product-images bucket)
create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  storage_path text not null,            -- products/{product_id}/{file name}
  alt_text text,
  sort_order int not null default 0
);

-- Marks which signed-in users are admins
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'viewer'
);

-- WhatsApp number, hero text and other settings the owner can edit
create table site_settings (
  key text primary key,
  value text
);

-- ---------------------------------------------------------------------------
-- Helper: is the signed-in user an admin?
-- ---------------------------------------------------------------------------

create function is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- Row-level security: anyone can read, only the admin can change
-- ---------------------------------------------------------------------------

alter table categories     enable row level security;
alter table products       enable row level security;
alter table product_images enable row level security;
alter table site_settings  enable row level security;
alter table profiles       enable row level security;

create policy "public read" on categories     for select using (true);
create policy "public read" on products       for select using (true);
create policy "public read" on product_images for select using (true);
create policy "public read" on site_settings  for select using (true);

create policy "admin write" on categories     for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin write" on products       for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin write" on product_images for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin write" on site_settings  for all to authenticated using (is_admin()) with check (is_admin());

create policy "read own profile" on profiles for select to authenticated using (id = auth.uid());

-- ---------------------------------------------------------------------------
-- Image storage: public to view, only the admin can upload, replace or delete
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);

create policy "admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and is_admin());
create policy "admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and is_admin());
create policy "admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and is_admin());
