-- Midhula Farm Hut: let the admin list and delete product photos
--
-- Supabase Storage needs a SELECT policy, besides DELETE, before the admin
-- can remove a file. Visitors still see photos through the public URL.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.

create policy "admin read" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and is_admin());
