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
  is_most_loved boolean not null default false,
  deleted_at timestamptz,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by text
);

create unique index if not exists idx_products_single_most_loved
  on jyos.products (is_most_loved)
  where is_most_loved = true;

-- Seed initial 12 catalogue products (9 cold-process soaps, 2 lip balms, 1 hair oil)
insert into jyos.products (
  id, product_type, name, short_tag, categories, skin_type, price, weight, cure_time, aroma,
  image, summary, why_love, ingredients, stock_status, batch_ready_label, is_active, is_most_loved, deleted_at, sort_order
) values
  (
    'multani-mitti', 'soap', 'Multani Mitti', 'Oil Control & Cool',
    array['oily-blemish', 'cooling'], 'Oily & Combination Skin', 120,
    '90–100g molded bar', '4–6 weeks air-cured', 'Clean earthy clay', '/images/multani-mitti.jpg',
    'Traditional Fuller''s earth clay gently absorbs excess oil and leaves skin fresh, smooth, and matte.',
    'A classic cooling cold-process bar that lifts everyday dust and excess sebum without harsh chemical cleansers.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Castor Oil','Shea Butter','Multani Mitti Clay'],
    'in_stock', 'Ready now', true, true, null, 1
  ),
  (
    'manjistha', 'soap', 'Manjistha', 'Natural Radiance',
    array['glow', 'everyday'], 'Dull & Uneven Skin', 140,
    '90–100g molded bar', '4–6 weeks air-cured', 'Subtle warm herbal root', '/images/manjistha.jpg',
    'Infused with Ayurvedic manjistha root to gently clarify tone and restore a calm, healthy glow.',
    'Rich in traditional skin-loving botanicals that soothe blemishes and promote even-looking skin naturally.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Unrefined Shea Butter','Castor Oil','Manjistha Root Powder'],
    'in_stock', 'Ready now', true, false, null, 2
  ),
  (
    'avarampoo', 'soap', 'Avarampoo', 'Herbal Skin Glow',
    array['glow', 'dry-sensitive'], 'Normal, Dry & Sensitive Skin', 130,
    '90–100g molded bar', '4–6 weeks air-cured', 'Soft sunlit floral-herbal', '/images/avarampoo.jpg',
    'Crafted with heirloom avarampoo petals treasured for soothing, brightening, and cooling tired skin.',
    'Leaves skin velvety soft and comfortably hydrated—gentle enough for everyday use across the whole family.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Shea Butter','Castor Oil','Dried Avarampoo Petals'],
    'in_stock', 'Ready now', true, false, null, 3
  ),
  (
    'kuppaimeni', 'soap', 'Kuppaimeni', 'Soothing Herbal',
    array['oily-blemish', 'dry-sensitive'], 'Sensitive & Blemish-Prone Skin', 130,
    '90–100g molded bar', '4–6 weeks air-cured', 'Fresh garden leaf', '/images/kuppaimeni.jpg',
    'Traditional South Indian kuppaimeni leaf infused slowly to comfort irritated, blemish-prone skin.',
    'Known for gentle clarifying care that calms redness and keeps skin feeling clean and balanced.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Castor Oil','Shea Butter','Kuppaimeni Leaf Powder'],
    'in_stock', 'Ready now', true, false, null, 4
  ),
  (
    'vettiver', 'soap', 'Vettiver', 'Cooling & Grounding',
    array['cooling', 'everyday'], 'All Skin Types', 130,
    '90–100g molded bar', '4–6 weeks air-cured', 'Earthy cooling vetiver root', '/images/vettiver.jpg',
    'Slow-cured with cooling vettiver roots for a crisp, refreshing bath ideal for warm weather.',
    'Naturally deodorizing and wonderfully soothing after sunny days, leaving a whisper of peaceful woody aroma.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Castor Oil','Shea Butter','Vettiver Root Infusion'],
    'in_stock', 'Ready now', true, false, null, 5
  ),
  (
    'sandalwood', 'soap', 'Sandalwood', 'Velvet Glow',
    array['glow', 'dry-sensitive'], 'Normal to Dry & Delicate Skin', 140,
    '90–100g molded bar', '4–6 weeks air-cured', 'Warm classic sandalwood', '/images/sandalwood.jpg',
    'Heirloom sandalwood blended into creamy plant oils for smooth, calm, and softly fragrant skin.',
    'A timeless cold-process bar that gently polishes and soothes dryness with a serene woody finish.',
    array['Olive Oil','Cold-Pressed Coconut Oil','Shea Butter','Castor Oil','Sandalwood Powder'],
    'in_stock', 'Ready now', true, false, null, 6
  ),
  (
    'turmeric', 'soap', 'Turmeric', 'Brightening Care',
    array['glow', 'everyday'], 'Normal, Dull & Uneven Skin', 130,
    '90–100g molded bar', '4–6 weeks air-cured', 'Warm earthy turmeric', '/images/turmeric.jpg',
    'A golden brightening bar made with natural herbal turmeric and gentle cold-pressed oils.',
    'Lifts everyday dullness and leaves skin naturally radiant without artificial colors or harsh detergents.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Unrefined Shea Butter','Castor Oil','Herbal Turmeric Powder'],
    'in_stock', 'Ready now', true, false, null, 7
  ),
  (
    'neem', 'soap', 'Neem', 'Clarifying Herbal',
    array['oily-blemish', 'cooling'], 'Oily & Blemish-Prone Skin', 120,
    '90–100g molded bar', '4–6 weeks air-cured', 'Crisp garden neem', '/images/neem.jpg',
    'Traditional antibacterial neem leaf and oil crafted into a gentle, everyday purifying bar.',
    'Balances excess oil and calms breakouts softly—without the stripping feeling of chemical cleansers.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Castor Oil','Neem Oil','Neem Leaf Powder'],
    'in_stock', 'Ready now', true, false, null, 8
  ),
  (
    'nutmeg', 'soap', 'Nutmeg', 'Warm Glow & Clarity',
    array['glow', 'oily-blemish'], 'Combination & Blemish-Prone Skin', 140,
    '90–100g molded bar', '4–6 weeks air-cured', 'Cozy gentle nutmeg spice', '/images/nutmeg.jpg',
    'Fine nutmeg blended into moisturizing plant oils to gently refine texture and brighten marks.',
    'A comforting small-batch bar valued for supporting clearer, smoother-looking skin over time.',
    array['Cold-Pressed Coconut Oil','Olive Oil','Shea Butter','Castor Oil','Fine Nutmeg Powder'],
    'in_stock', 'Ready now', true, false, null, 9
  ),
  (
    'choco-lip-balm', 'lip_balm', 'Choco Lip Balm', 'Rich Moisture',
    array['dry-sensitive', 'everyday'], 'Dry & Chapped Lips', 80,
    '8g', 'Freshly poured', 'Natural warm cocoa', '/images/choco-lip-balm.jpg',
    'Nourishing chocolate-butter lip balm crafted in small batches to keep lips soft and supple.',
    'Locks in lasting natural hydration with zero mineral oil, parabens, or artificial flavors.',
    array['Cocoa Butter','Shea Butter','Sweet Almond Oil','Beeswax'],
    'in_stock', 'Ready now', true, false, null, 10
  ),
  (
    'pink-lip-balm', 'lip_balm', 'Pink Lip Balm', 'Soft Tinted Care',
    array['dry-sensitive', 'glow'], 'Dry & Dull Lips', 80,
    '8g', 'Freshly poured', 'Delicate soft botanical', '/images/pink-lip-balm.jpg',
    'A gentle moisturizing lip balm offering a soft natural rosy feel for everyday wear.',
    'Deeply conditions dry lips while adding a subtle healthy tint without synthetic dyes.',
    array['Shea Butter','Cocoa Butter','Sweet Almond Oil','Beeswax','Natural Botanical Tint'],
    'in_stock', 'Ready now', true, false, null, 11
  ),
  (
    'magnetised-hair-oil', 'hair_oil', 'Magnetised Hair Oil', 'Nourishing Herbal Oil',
    array['everyday', 'cooling'], 'All Hair & Scalp Types', 199,
    '100ml', 'Slow herbal infusion · 4–5 days magnetised', 'Pure herbal oil', '/images/magnetised-hair-oil.jpg',
    'Small-batch herbal hair oil infused with 10 botanicals and placed between strong magnets for 4–5 days to support deeper scalp absorption, circulation, and stronger roots.',
    'After slow herbal infusion, each bottle is placed between strong magnets for 4–5 days—a traditional magnetising step believed to energise the oil, enhance scalp micro-circulation, improve nutrient absorption into hair follicles, and promote thicker, healthier-looking hair without mineral oil or silicones.',
    array['Cold-Pressed Plant Oils','Aloe Vera','Fenugreek Seeds','Shoe Flower (Hibiscus)','Amla','Neem Leaves','Nigella Seeds','Rosemary','Avarampoo','Dry Rose Petals','Vettiver Roots'],
    'in_stock', 'Ready now', true, false, null, 12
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
    'neem',
    'Ananya R.',
    'Bengaluru',
    5,
    'My skin feels so calm and refreshed after using the Neem bar every evening—genuinely herbal without drying me out.',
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

create or replace function jyos.set_most_loved_product(target_product_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not jyos.is_allowed_user() then
    raise exception 'Not authorized to update Most Loved product'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from jyos.products
    where id = target_product_id
      and is_active = true
  ) then
    raise exception 'Product must exist and be active to be set as Most Loved'
      using errcode = '22023';
  end if;

  update jyos.products
  set is_most_loved = false
  where is_most_loved = true
    and id <> target_product_id;

  update jyos.products
  set is_most_loved = true
  where id = target_product_id;
end;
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

-- Public review inserts go through the Cloudflare Worker POST /api/reviews endpoint
-- (Turnstile + per-IP rate limiting) using SUPABASE_SECRET_KEY.
drop policy if exists "Anyone can submit a review" on jyos.reviews;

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
grant usage on schema jyos to anon, authenticated, service_role;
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
  is_most_loved,
  sort_order
) on jyos.products to anon;
grant select, insert, update, delete on jyos.products to authenticated;
grant select, insert, update, delete on jyos.products to service_role;
grant select on jyos.reviews to anon, authenticated;
grant update, delete on jyos.reviews to authenticated;
grant select, insert, update, delete on jyos.reviews to service_role;
grant select, insert, update, delete on jyos.allowed_users to authenticated, service_role;
grant execute on function jyos.is_email_confirmed() to authenticated;
grant execute on function jyos.is_allowed_user() to authenticated;
grant execute on function jyos.is_admin() to authenticated;
revoke all on function jyos.set_most_loved_product(text) from public, anon;
grant execute on function jyos.set_most_loved_product(text) to authenticated;
