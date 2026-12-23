-- Jyo's Signature — Domain Schema (`jyos`)
-- Run this script once in Supabase SQL Editor.
-- IMPORTANT: Also add `jyos` to Supabase Dashboard -> Project Settings -> Data API -> Exposed schemas.

create schema if not exists jyos;

-- 1. Authorized family allowlist (replaces VITE_ALLOWED_EMAILS)
create table if not exists jyos.allowed_users (
  email text primary key,
  display_name text,
  role text not null default 'family',
  created_at timestamptz not null default now()
);

-- Seed authorized family emails
insert into jyos.allowed_users (email, display_name, role) values
  ('karthikeyan.boopathy@gmail.com', 'Karthikeyan', 'admin'),
  ('karthikeyan.tandl@gmail.com', 'Karthikeyan', 'family'),
  ('jothilakshmi.karthikeyan@gmail.com', 'Jothilakshmi', 'family')
on conflict (email) do nothing;

-- 2. Live product catalog & curing inventory
create table if not exists jyos.soaps (
  id text primary key,
  product_type text not null default 'soap',
  name text not null,
  short_tag text not null,
  categories text[] not null default '{}',
  skin_type text not null,
  price integer not null check (price >= 0),
  weight text not null default '100g hand-cut bar',
  cure_time text not null default '5 weeks air-cured',
  aroma text not null,
  image text not null,
  summary text not null,
  why_love text not null,
  ingredients text[] not null default '{}',
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'low_stock', 'curing', 'sold_out')),
  batch_ready_label text not null default 'Ready now',
  is_active boolean not null default true,
  deleted_at timestamptz,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Seed initial 6 cold-process soaps
insert into jyos.soaps (
  id, name, short_tag, categories, skin_type, price, weight, cure_time, aroma,
  image, summary, why_love, ingredients, stock_status, batch_ready_label, sort_order
) values
  (
    'turmeric',
    'Turmeric, Saffron & Honey',
    'Brightening & Glow',
    array['glow', 'everyday'],
    'Normal, Dull & Uneven Skin',
    260,
    '100g hand-cut bar',
    '5 weeks air-cured',
    'Warm honey & subtle earthy spice',
    '/images/turmeric.jpg',
    'A golden brightening bar infused with wild kasturi turmeric, Kashmiri saffron threads, and raw forest honey.',
    'Gently lifts dullness and leaves skin naturally radiant while raw honey locks in soft, bouncy moisture without any artificial dyes.',
    array['Cold-Pressed Coconut Oil','Extra Virgin Olive Oil','Unrefined Shea Butter','Castor Oil','Kasturi Turmeric','Saffron Strands','Raw Honey','Sweet Orange Essential Oil'],
    'in_stock',
    'Ready now',
    1
  ),
  (
    'neem',
    'Neem, Tulsi & Tea Tree',
    'Clarifying Herbal',
    array['oily-blemish', 'cooling'],
    'Oily & Blemish-Prone Skin',
    230,
    '100g hand-cut bar',
    '6 weeks air-cured',
    'Crisp garden neem & fresh tulsi',
    '/images/neem.jpg',
    'Traditional antibacterial neem and sacred tulsi leaf paired with pure tea tree essential oil for clean, calm skin.',
    'Balances excess oil and calms angry bumps gently—without the harsh stripping feeling of chemical anti-acne cleansers.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Neem Oil','Fresh Neem Leaf Infusion','Tulsi Leaf Powder','French Green Clay','Pure Tea Tree Essential Oil'],
    'in_stock',
    'Ready now',
    2
  ),
  (
    'lavender',
    'Lavender & Colloidal Oatmeal',
    'Ultra-Gentle Calm',
    array['dry-sensitive', 'everyday'],
    'Dry, Tight & Sensitive Skin',
    250,
    '100g hand-cut bar',
    '5 weeks air-cured',
    'Soft floral lavender & warm oats',
    '/images/lavender.jpg',
    'Silky finely ground oats suspended in creamy shea butter with calming lavender essential oil.',
    'Creates a soothing milky lather that comforts dry, flaky, or easily irritated skin—ideal for relaxing evening showers.',
    array['Unrefined Shea Butter','Sweet Almond Oil','Olive Oil','Cold-Pressed Coconut Oil','Colloidal Oatmeal','Natural Purple Clay','Pure Lavender Essential Oil'],
    'in_stock',
    'Ready now',
    3
  ),
  (
    'sandalwood',
    'Sandalwood, Rose & Clay',
    'Velvet Glow',
    array['glow', 'dry-sensitive'],
    'Normal to Dry & Delicate Skin',
    270,
    '100g hand-cut bar',
    '6 weeks air-cured',
    'Woody sandalwood & fresh rose petals',
    '/images/sandalwood.jpg',
    'Heirloom sandalwood and sun-dried rose petals swirled with gentle pink kaolin clay for velvety smooth skin.',
    'A timeless spa-like bar that softly polishes and calms redness while leaving a whisper of peaceful woody-floral aroma.',
    array['Olive Oil','Cold-Pressed Coconut Oil','Shea & Cocoa Butter','Sandalwood Powder','Dried Rose Petal Infusion','Pink Kaolin Clay','Rose Geranium Essential Oil'],
    'in_stock',
    'Ready now',
    4
  ),
  (
    'aloe',
    'Aloe Vera & Cucumber',
    'Daily Hydration',
    array['everyday', 'dry-sensitive', 'cooling'],
    'All Skin Types & Sensitive',
    220,
    '100g hand-cut bar',
    '4–5 weeks air-cured',
    'Fresh dew & cooling green cucumber',
    '/images/aloe.svg',
    'Fresh home-scooped aloe gel and cool cucumber juice blended into a light, hydrating everyday family bar.',
    'Perfect for hot mornings and sun-kissed skin. Leaves zero residue—just clean, refreshed, comfortable hydration for the whole family.',
    array['Fresh Aloe Vera Gel','Cucumber Juice','Olive Oil','Cold-Pressed Coconut Oil','Castor Oil','White Kaolin Clay','Gentle Spearmint Essential Oil'],
    'in_stock',
    'Ready now',
    5
  ),
  (
    'charcoal',
    'Activated Charcoal & Peppermint',
    'Cooling Detox',
    array['cooling', 'oily-blemish'],
    'Oily, Combination & Congested Skin',
    240,
    '100g hand-cut bar',
    '6 weeks air-cured',
    'Brisk cooling peppermint leaf',
    '/images/charcoal.svg',
    'Fine coconut-shell activated charcoal marbled with creamy plant oils and a refreshing splash of peppermint.',
    'Draws out everyday dust, sweat, and urban buildup from pores while giving a crisp, invigorating tingle after workouts or long commutes.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Castor Oil','Shea Butter','Activated Coconut Charcoal','Pure Peppermint Essential Oil'],
    'in_stock',
    'Ready now',
    6
  )
on conflict (id) do nothing;

-- 3. Helper function for RLS write checks
create or replace function jyos.is_allowed_user()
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
  );
$$;

-- 4. Row-Level Security policies
alter table jyos.allowed_users enable row level security;
alter table jyos.soaps enable row level security;

drop policy if exists "Users can check own allowlist entry" on jyos.allowed_users;
create policy "Users can check own allowlist entry"
  on jyos.allowed_users
  for select
  to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

drop policy if exists "Public can view soaps" on jyos.soaps;
create policy "Public can view soaps"
  on jyos.soaps
  for select
  to anon, authenticated
  using (is_active = true or jyos.is_allowed_user());

drop policy if exists "Allowed users can insert soaps" on jyos.soaps;
create policy "Allowed users can insert soaps"
  on jyos.soaps
  for insert
  to authenticated
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can update soaps" on jyos.soaps;
create policy "Allowed users can update soaps"
  on jyos.soaps
  for update
  to authenticated
  using (jyos.is_allowed_user())
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can delete soaps" on jyos.soaps;
create policy "Allowed users can delete soaps"
  on jyos.soaps
  for delete
  to authenticated
  using (jyos.is_allowed_user());

-- 5. Schema & table grants
grant usage on schema jyos to anon, authenticated;
grant select on jyos.soaps to anon, authenticated;
grant insert, update, delete on jyos.soaps to authenticated;
grant select on jyos.allowed_users to authenticated;
grant execute on function jyos.is_allowed_user() to anon, authenticated;
