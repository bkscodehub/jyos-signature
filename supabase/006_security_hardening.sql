-- Jyo's Signature — Security Hardening (Issues #8, #9, #11)
-- Run this script once in Supabase SQL Editor on your existing database.

-- 1. Issue #8: Require confirmed email in auth.users for all RLS helper checks
create or replace function jyos.is_email_confirmed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and lower(u.email) = lower(auth.jwt() ->> 'email')
  );
$$;

create or replace function jyos.is_allowed_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select jyos.is_email_confirmed()
    and exists (
      select 1
      from jyos.allowed_users
      where lower(email) = lower(auth.jwt() ->> 'email')
    );
$$;

create or replace function jyos.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select jyos.is_email_confirmed()
    and exists (
      select 1
      from jyos.allowed_users
      where lower(email) = lower(auth.jwt() ->> 'email')
        and role = 'admin'
    );
$$;

grant execute on function jyos.is_email_confirmed() to authenticated;
grant execute on function jyos.is_allowed_user() to anon, authenticated;
grant execute on function jyos.is_admin() to authenticated;

drop policy if exists "Users can check own allowlist entry" on jyos.allowed_users;
create policy "Users can check own allowlist entry"
  on jyos.allowed_users
  for select
  to authenticated
  using (
    lower(email) = lower(auth.jwt() ->> 'email')
    and jyos.is_email_confirmed()
  );

-- 2. Issue #9: Restrict anon SELECT on jyos.products to public columns only
-- (Hides staff emails in updated_by and internal deleted_at/updated_at metadata)
revoke select on jyos.products from anon;
grant select (
  id,
  product_type,
  name,
  short_tag,
  categories,
  skin_type,
  price,
  weight,
  cure_time,
  aroma,
  image,
  summary,
  why_love,
  ingredients,
  stock_status,
  batch_ready_label,
  is_active,
  sort_order
) on jyos.products to anon;
grant select on jyos.products to authenticated;

-- 3. Issue #11: Enforce safe product image URLs (local /images/... or https://)
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_image_safe_url'
      and conrelid = 'jyos.products'::regclass
  ) then
    alter table jyos.products
      add constraint products_image_safe_url
      check (image ~ '^(/images/|https://)' and image not like '%..%');
  end if;
end $$;
