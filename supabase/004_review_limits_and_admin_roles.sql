-- Jyo's Signature — Review Field Length Limits & Admin Role Policies
-- Run this script once in Supabase SQL Editor on your existing database.

-- 1. Safely clamp any existing overlong review values, then enforce DB column limits
update jyos.reviews
set
  author_name = case when author_name is not null then left(trim(author_name), 60) else null end,
  location = left(trim(location), 60),
  comment = left(trim(comment), 500);

-- Drop the insert policy first (Postgres blocks altering column types referenced by a policy)
drop policy if exists "Anyone can submit a review" on jyos.reviews;

alter table jyos.reviews
  alter column author_name type varchar(60),
  alter column location type varchar(60),
  alter column comment type varchar(500);

-- Recreate insert policy enforcing the new length bounds
create policy "Anyone can submit a review"
  on jyos.reviews
  for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(trim(location)) between 1 and 60
    and char_length(trim(comment)) between 1 and 500
    and (author_name is null or char_length(trim(author_name)) <= 60)
    and is_approved = true
  );

-- 2. Admin-only helper function & RLS policies on jyos.allowed_users
create or replace function jyos.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from jyos.allowed_users
    where lower(email) = lower(auth.jwt() ->> 'email')
      and role = 'admin'
  );
$$;

grant execute on function jyos.is_admin() to authenticated;

drop policy if exists "Admins can view all allowed users" on jyos.allowed_users;
create policy "Admins can view all allowed users"
  on jyos.allowed_users
  for select
  to authenticated
  using (jyos.is_admin());

drop policy if exists "Admins can insert allowed users" on jyos.allowed_users;
create policy "Admins can insert allowed users"
  on jyos.allowed_users
  for insert
  to authenticated
  with check (jyos.is_admin());

drop policy if exists "Admins can update allowed users" on jyos.allowed_users;
create policy "Admins can update allowed users"
  on jyos.allowed_users
  for update
  to authenticated
  using (jyos.is_admin())
  with check (jyos.is_admin());

drop policy if exists "Admins can delete allowed users" on jyos.allowed_users;
create policy "Admins can delete allowed users"
  on jyos.allowed_users
  for delete
  to authenticated
  using (jyos.is_admin());

grant insert, update, delete on jyos.allowed_users to authenticated;
