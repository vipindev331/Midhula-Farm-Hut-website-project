 insert into profiles (id, role)
  select id, 'admin' from auth.users where email = 'add email id here'
  on conflict (id) do update set role = 'admin';