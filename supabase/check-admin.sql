-- Cannot sign in? Run this in the Supabase SQL Editor. It changes nothing.
-- Every account should show confirmed = true, and yours should show admin = true.
select
  u.email,
  u.email_confirmed_at is not null as confirmed,
  a.user_id is not null as admin,
  u.last_sign_in_at
from auth.users u
left join public.admins a on a.user_id = u.id
order by u.created_at desc;
