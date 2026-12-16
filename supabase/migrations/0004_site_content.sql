-- Midhula Farm Hut: site details, Instagram, YouTube and "Follow us" links,
-- edited in the admin panel instead of the content/*.ts files.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.
-- It fills everything with the current website data, so nothing changes on
-- the site until you edit it in the admin panel. Safe to run more than once.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Tiles in the Instagram section
create table if not exists instagram_posts (
  id uuid primary key default gen_random_uuid(),
  url text not null,                      -- link to the post or the profile
  image_path text,                        -- photo in the product-images bucket (instagram/...)
  alt_text text not null default '',      -- what the photo shows
  tone text not null default '#a0106e',   -- tile colour when there is no photo
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Videos in the YouTube section
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text,                        -- 11-character video id; empty = links to the channel
  title_en text not null,
  title_ml text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Icons under "Follow us" in the footer
create table if not exists social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null
    check (platform in ('instagram', 'youtube', 'facebook', 'whatsapp', 'telegram', 'x', 'threads', 'email', 'website')),
  url text not null default '',           -- empty for whatsapp = the site's WhatsApp link
  label text,                             -- optional name read out by screen readers
  sort_order int not null default 0
);

-- ---------------------------------------------------------------------------
-- Row-level security: anyone can read, only the admin can change
-- ---------------------------------------------------------------------------

alter table instagram_posts enable row level security;
alter table videos          enable row level security;
alter table social_links    enable row level security;

drop policy if exists "public read" on instagram_posts;
drop policy if exists "public read" on videos;
drop policy if exists "public read" on social_links;
drop policy if exists "admin write" on instagram_posts;
drop policy if exists "admin write" on videos;
drop policy if exists "admin write" on social_links;

create policy "public read" on instagram_posts for select using (true);
create policy "public read" on videos          for select using (true);
create policy "public read" on social_links    for select using (true);

create policy "admin write" on instagram_posts for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin write" on videos          for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin write" on social_links    for all to authenticated using (is_admin()) with check (is_admin());

grant select on instagram_posts, videos, social_links to anon, authenticated;
grant insert, update, delete on instagram_posts, videos, social_links to authenticated;

-- ---------------------------------------------------------------------------
-- Current website data
-- ---------------------------------------------------------------------------

insert into site_settings (key, value) values
  ('name', 'Midhula Farm Hut'),
  ('tagline', 'Discover the beauty of aquarium life'),
  ('description', 'Farm-bred guppies, swordtails and fish food from a family fish farm in Thrissur, Kerala. Affordable prices, safe courier across India. Order on WhatsApp.'),
  ('whatsapp_number', ''),
  ('whatsapp_link', 'https://wa.me/message/PVOGZKLF7AGGK1'),
  ('email', 'midhulafarmhut@gmail.com'),
  ('address', E'Nooluvally, Mupliyam Chembuchira Road\nChembuchira, Thrissur 680684\nKerala, India'),
  ('locality', 'Chembuchira'),
  ('region', 'Kerala'),
  ('postal_code', '680684'),
  ('map_url', 'https://g.page/midhula-farm-hut'),
  ('directions_url', 'https://www.google.com/maps/dir/?api=1&destination=Midhula+Farm+Hut%2C+Chembuchira%2C+Thrissur+680684'),
  ('instagram_handle', '@midhula_farm_hut'),
  ('instagram_url', 'https://www.instagram.com/midhula_farm_hut/'),
  ('youtube_handle', '@Midhula_Farm_Hut'),
  ('youtube_url', 'https://www.youtube.com/@Midhula_Farm_Hut')
on conflict (key) do nothing;

insert into instagram_posts (url, alt_text, tone, sort_order)
select * from (values
  ('https://www.instagram.com/midhula_farm_hut/', 'Guppies at Midhula Farm Hut', '#a0106e', 0),
  ('https://www.instagram.com/midhula_farm_hut/', 'Swordtails at Midhula Farm Hut', '#2f6fd6', 1),
  ('https://www.instagram.com/midhula_farm_hut/', 'Guppy fry at Midhula Farm Hut', '#3daa4f', 2),
  ('https://www.instagram.com/midhula_farm_hut/', 'Fish ponds at Midhula Farm Hut', '#1f4fa8', 3),
  ('https://www.instagram.com/midhula_farm_hut/', 'Fish food at Midhula Farm Hut', '#c4527f', 4),
  ('https://www.instagram.com/midhula_farm_hut/', 'Packing an order at Midhula Farm Hut', '#2a8a5a', 5)
) as v(url, alt_text, tone, sort_order)
where not exists (select 1 from instagram_posts);

insert into videos (youtube_id, title_en, title_ml, sort_order)
select * from (values
  ('', 'Fish food: Artemia, flakes and spirulina', 'മീൻ തീറ്റ: ആർട്ടീമിയ, ഫ്ലേക്സ്, സ്പിരുലിന', 0),
  ('', 'Breeding swordtails at the farm', 'ഫാമിലെ സ്വോർഡ്ടെയിൽ ബ്രീഡിംഗ്', 1),
  ('', 'A new batch of guppy fry', 'പുതിയ ഗപ്പി കുഞ്ഞുങ്ങൾ', 2)
) as v(youtube_id, title_en, title_ml, sort_order)
where not exists (select 1 from videos);

insert into social_links (platform, url, sort_order)
select * from (values
  ('instagram', 'https://www.instagram.com/midhula_farm_hut/', 0),
  ('youtube', 'https://www.youtube.com/@Midhula_Farm_Hut', 1),
  ('facebook', 'https://www.facebook.com/search/top?q=Midhula%20Farm%20Hut', 2),
  ('whatsapp', '', 3)
) as v(platform, url, sort_order)
where not exists (select 1 from social_links);
