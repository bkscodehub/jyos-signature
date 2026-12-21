-- Optional server-side allowlist table for future backend APIs / RLS policies.
-- Run this in Supabase SQL Editor when you are ready to lock down database tables.

create table if not exists public.allowed_users (
  email text primary key,
  display_name text,
  role text not null default 'family',
  created_at timestamptz not null default now()
);

alter table public.allowed_users enable row level security;

-- Authenticated users can only read their own allowlist row.
create policy "Users can check own allowlist entry"
  on public.allowed_users
  for select
  to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Replace with your real email addresses (and 2 family members later):
-- insert into public.allowed_users (email, display_name, role) values
--   ('you@gmail.com', 'Owner', 'admin');
