-- Jyo's Signature — Multi-Product Types & Soft Delete Migration
-- Run this script once in Supabase SQL Editor on your existing database.

alter table jyos.soaps
  add column if not exists product_type text not null default 'soap';

alter table jyos.soaps
  add column if not exists is_active boolean not null default true;

alter table jyos.soaps
  add column if not exists deleted_at timestamptz;

-- Allow anon/public to read only active products; allowlisted admins see all (including hidden/soft-deleted)
drop policy if exists "Public can view soaps" on jyos.soaps;
create policy "Public can view soaps"
  on jyos.soaps
  for select
  to anon, authenticated
  using (is_active = true or jyos.is_allowed_user());

-- Ensure anon role can execute the RLS helper when evaluating the SELECT policy
grant execute on function jyos.is_allowed_user() to anon, authenticated;
