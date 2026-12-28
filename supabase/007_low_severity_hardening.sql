-- Jyo's Signature — Low-Severity Security Hardening (Issue #13)
-- Run this script once in Supabase SQL Editor on your existing database.

-- 1. Normalize allowlist emails to lowercase & add CHECK constraints
update jyos.allowed_users
set email = lower(trim(email))
where email <> lower(trim(email));

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'allowed_users_email_lowercase'
      and conrelid = 'jyos.allowed_users'::regclass
  ) then
    alter table jyos.allowed_users
      add constraint allowed_users_email_lowercase
      check (email = lower(email) and email <> '');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'allowed_users_role_valid'
      and conrelid = 'jyos.allowed_users'::regclass
  ) then
    alter table jyos.allowed_users
      add constraint allowed_users_role_valid
      check (role in ('admin', 'family'));
  end if;
end $$;

-- 2. Enforce product_type allowlist & text length bounds on jyos.products
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_type_valid'
      and conrelid = 'jyos.products'::regclass
  ) then
    alter table jyos.products
      add constraint products_type_valid
      check (product_type in ('soap', 'lip_balm', 'hair_oil', 'body_care', 'other'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'products_text_lengths'
      and conrelid = 'jyos.products'::regclass
  ) then
    alter table jyos.products
      add constraint products_text_lengths
      check (
        char_length(name) between 1 and 120
        and char_length(short_tag) <= 60
        and char_length(skin_type) <= 100
        and char_length(weight) <= 60
        and char_length(cure_time) <= 60
        and char_length(aroma) <= 120
        and char_length(summary) <= 500
        and char_length(why_love) <= 1000
        and char_length(batch_ready_label) <= 80
      );
  end if;
end $$;

-- 3. Enforce admin self-lockout protection in RLS (cannot demote or delete own row)
drop policy if exists "Admins can update allowed users" on jyos.allowed_users;
create policy "Admins can update allowed users"
  on jyos.allowed_users
  for update
  to authenticated
  using (
    jyos.is_admin()
    and lower(email) <> lower(auth.jwt() ->> 'email')
  )
  with check (
    jyos.is_admin()
    and lower(email) <> lower(auth.jwt() ->> 'email')
  );

drop policy if exists "Admins can delete allowed users" on jyos.allowed_users;
create policy "Admins can delete allowed users"
  on jyos.allowed_users
  for delete
  to authenticated
  using (
    jyos.is_admin()
    and lower(email) <> lower(auth.jwt() ->> 'email')
  );

-- 4. Server-side audit trigger for jyos.products (do not trust client updated_at/updated_by)
create or replace function jyos.set_product_audit_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  jwt_email text := nullif(lower(trim(coalesce(auth.jwt() ->> 'email', ''))), '');
begin
  new.updated_at := now();
  if jwt_email is not null then
    new.updated_by := jwt_email;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_products_audit on jyos.products;
create trigger trg_products_audit
  before insert or update on jyos.products
  for each row
  execute function jyos.set_product_audit_fields();

-- 5. Split anon vs authenticated SELECT policies so anon never calls is_allowed_user()
drop policy if exists "Public can view products" on jyos.products;
drop policy if exists "Anon can view active products" on jyos.products;
drop policy if exists "Authenticated can view products" on jyos.products;

create policy "Anon can view active products"
  on jyos.products
  for select
  to anon
  using (is_active = true);

create policy "Authenticated can view products"
  on jyos.products
  for select
  to authenticated
  using (is_active = true or jyos.is_allowed_user());

drop policy if exists "Public can view approved reviews" on jyos.reviews;
drop policy if exists "Anon can view approved reviews" on jyos.reviews;
drop policy if exists "Authenticated can view reviews" on jyos.reviews;

create policy "Anon can view approved reviews"
  on jyos.reviews
  for select
  to anon
  using (is_approved = true);

create policy "Authenticated can view reviews"
  on jyos.reviews
  for select
  to authenticated
  using (is_approved = true or jyos.is_allowed_user());

-- Revoke anon execute privilege on auth helper functions
revoke execute on function jyos.is_allowed_user() from anon;
revoke execute on function jyos.is_allowed_user() from public;
grant execute on function jyos.is_allowed_user() to authenticated;
