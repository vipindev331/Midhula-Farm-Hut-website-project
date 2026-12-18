-- Midhula Farm Hut: photos of the farm, shown in the "Our farm" section of the
-- homepage (at most 3, edited in admin -> Farm photos).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once. The photo files go in the product-images bucket
-- (farm/...), which already lets anyone view and only the admin upload.

create table if not exists farm_photos (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,               -- photo in the product-images bucket (farm/...)
  alt_text text not null default '',      -- what the photo shows
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table farm_photos enable row level security;

drop policy if exists "public read" on farm_photos;
drop policy if exists "admin write" on farm_photos;
create policy "public read" on farm_photos for select using (true);
create policy "admin write" on farm_photos for all to authenticated using (is_admin()) with check (is_admin());

grant select on farm_photos to anon, authenticated;
grant insert, update, delete on farm_photos to authenticated;
