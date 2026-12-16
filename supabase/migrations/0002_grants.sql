-- Midhula Farm Hut: table access for the website's roles
--
-- New Supabase projects do not give the public API roles access to tables
-- created in SQL, so every request failed with "permission denied" (42501).
-- These grants open the tables to the API; the row-level security policies
-- from 0001 still decide what each role may do (anyone reads, only the
-- admin writes).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.

grant usage on schema public to anon, authenticated;

-- Visitors (anon) and signed-in users can read the shop data
grant select on categories, products, product_images, site_settings to anon, authenticated;

-- Signed-in users may attempt changes; RLS allows them only for the admin
grant insert, update, delete on categories, products, product_images, site_settings to authenticated;

-- A signed-in user can read their own profile (RLS limits it to their row)
grant select on profiles to authenticated;

grant execute on function is_admin() to anon, authenticated;
