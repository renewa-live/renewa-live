-- Give someone access to the admin console.
--   1. Supabase → Authentication → Users → Add user. Enter their email, set a
--      strong password and tick "Auto Confirm User".
--   2. Put the same email below and run this in the SQL Editor.

insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing
returning user_id;  -- no row returned means no user has that email, or they are already an admin
