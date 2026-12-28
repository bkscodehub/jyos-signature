-- Jyo's Signature — Domain Schema (`jyos`)
-- Run this script once in Supabase SQL Editor.
-- IMPORTANT: Also add `jyos` to Supabase Dashboard -> Project Settings -> Data API -> Exposed schemas.

create schema if not exists jyos;

-- 1. Authorized family allowlist (replaces VITE_ALLOWED_EMAILS)
create table if not exists jyos.allowed_users (
  email text primary key check (email = lower(email) and email <> ''),
  display_name text,
  role text not null default 'family' check (role in ('admin', 'family')),
  created_at timestamptz not null default now()
);

-- Seed authorized family emails privately in Supabase Dashboard -> SQL Editor (do not commit personal emails)
-- Example:
-- insert into jyos.allowed_users (email, display_name, role) values
--   ('admin@example.com', 'Admin Name', 'admin'),
--   ('family@example.com', 'Family Name', 'family')
-- on conflict (email) do nothing;

-- 2. Live product catalog & curing inventory
create table if not exists jyos.products (
  id text primary key,
  product_type text not null default 'soap'
    check (product_type in ('soap', 'lip_balm', 'hair_oil', 'body_care', 'other')),
  name text not null check (char_length(name) between 1 and 120),
  short_tag text not null check (char_length(short_tag) <= 60),
  categories text[] not null default '{}',
  skin_type text not null check (char_length(skin_type) <= 100),
  price integer not null check (price >= 0),
  weight text not null default '100g hand-cut bar' check (char_length(weight) <= 60),
  cure_time text not null default '5 weeks air-cured' check (char_length(cure_time) <= 60),
  aroma text not null check (char_length(aroma) <= 120),
  image text not null check (image ~ '^(/images/|https://)' and image not like '%..%'),
  summary text not null check (char_length(summary) <= 500),
  why_love text not null check (char_length(why_love) <= 1000),
  ingredients text[] not null default '{}',
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'low_stock', 'curing', 'sold_out')),
  batch_ready_label text not null default 'Ready now' check (char_length(batch_ready_label) <= 80),
  is_active boolean not null default true,
  deleted_at timestamptz,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Seed initial 6 cold-process soaps
insert into jyos.products (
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

-- 3. Customer reviews (created_at tracked in DB, not shown in UI)
create table if not exists jyos.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references jyos.products(id) on delete cascade,
  author_name varchar(60),
  location varchar(60) not null check (char_length(trim(location)) > 0),
  rating smallint not null check (rating between 1 and 5),
  comment varchar(500) not null check (char_length(trim(comment)) > 0),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_created
  on jyos.reviews (product_id, created_at desc);

insert into jyos.reviews (id, product_id, author_name, location, rating, comment, is_approved)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'lavender',
    'Ananya R.',
    'Bengaluru',
    5,
    'My skin usually feels tight right after a bath, especially in winter. The Lavender & Oatmeal bar leaves it calm and moisturized without needing lotion immediately.',
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'turmeric',
    'Meera K.',
    'Chennai',
    5,
    'Ordering on WhatsApp was so effortless. I bought Turmeric & Saffron along with Neem & Tulsi for my brother—both smell genuinely herbal, not like perfume.',
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'sandalwood',
    'Prakash & Divya S.',
    'Hyderabad',
    5,
    'The Sandalwood & Rose bar lasts remarkably long on a wooden dish and creates the softest lather. It has become our entire family''s everyday favorite.',
    true
  )
on conflict (id) do nothing;

-- 4. Helper functions for RLS write checks (require confirmed email in auth.users)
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

-- 5. Row-Level Security policies
alter table jyos.allowed_users enable row level security;
alter table jyos.products enable row level security;
alter table jyos.reviews enable row level security;

drop policy if exists "Users can check own allowlist entry" on jyos.allowed_users;
create policy "Users can check own allowlist entry"
  on jyos.allowed_users
  for select
  to authenticated
  using (
    lower(email) = lower(auth.jwt() ->> 'email')
    and jyos.is_email_confirmed()
  );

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

-- Server-side audit trigger for jyos.products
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

drop policy if exists "Allowed users can insert products" on jyos.products;
create policy "Allowed users can insert products"
  on jyos.products
  for insert
  to authenticated
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can update products" on jyos.products;
create policy "Allowed users can update products"
  on jyos.products
  for update
  to authenticated
  using (jyos.is_allowed_user())
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can delete products" on jyos.products;
create policy "Allowed users can delete products"
  on jyos.products
  for delete
  to authenticated
  using (jyos.is_allowed_user());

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

drop policy if exists "Anyone can submit a review" on jyos.reviews;
create policy "Anyone can submit a review"
  on jyos.reviews
  for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(trim(location)) between 1 and 60
    and char_length(trim(comment)) between 1 and 500
    and (author_name is null or char_length(trim(author_name)) <= 60)
    and is_approved = false
  );

drop policy if exists "Allowed users can update reviews" on jyos.reviews;
create policy "Allowed users can update reviews"
  on jyos.reviews
  for update
  to authenticated
  using (jyos.is_allowed_user())
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can delete reviews" on jyos.reviews;
create policy "Allowed users can delete reviews"
  on jyos.reviews
  for delete
  to authenticated
  using (jyos.is_allowed_user());

-- 6. Schema & table grants
grant usage on schema jyos to anon, authenticated;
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
grant select, insert, update, delete on jyos.products to authenticated;
grant select, insert on jyos.reviews to anon, authenticated;
grant update, delete on jyos.reviews to authenticated;
grant select, insert, update, delete on jyos.allowed_users to authenticated;
grant execute on function jyos.is_email_confirmed() to authenticated;
grant execute on function jyos.is_allowed_user() to authenticated;
grant execute on function jyos.is_admin() to authenticated;
