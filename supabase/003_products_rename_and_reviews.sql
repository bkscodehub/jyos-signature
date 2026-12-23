-- Jyo's Signature — Rename `jyos.soaps` -> `jyos.products` & Add Customer Reviews
-- Run this script once in Supabase SQL Editor on your existing database.

-- 1. Safely rename jyos.soaps -> jyos.products (preserves all rows, constraints, and FKs)
do $$
begin
  if to_regclass('jyos.soaps') is not null and to_regclass('jyos.products') is null then
    alter table jyos.soaps rename to products;
  end if;
end $$;

-- Ensure RLS and policies are cleanly configured on jyos.products
alter table jyos.products enable row level security;

drop policy if exists "Public can view soaps" on jyos.products;
drop policy if exists "Public can view products" on jyos.products;
create policy "Public can view products"
  on jyos.products
  for select
  to anon, authenticated
  using (is_active = true or jyos.is_allowed_user());

drop policy if exists "Allowed users can insert soaps" on jyos.products;
drop policy if exists "Allowed users can insert products" on jyos.products;
create policy "Allowed users can insert products"
  on jyos.products
  for insert
  to authenticated
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can update soaps" on jyos.products;
drop policy if exists "Allowed users can update products" on jyos.products;
create policy "Allowed users can update products"
  on jyos.products
  for update
  to authenticated
  using (jyos.is_allowed_user())
  with check (jyos.is_allowed_user());

drop policy if exists "Allowed users can delete soaps" on jyos.products;
drop policy if exists "Allowed users can delete products" on jyos.products;
create policy "Allowed users can delete products"
  on jyos.products
  for delete
  to authenticated
  using (jyos.is_allowed_user());

grant select on jyos.products to anon, authenticated;
grant insert, update, delete on jyos.products to authenticated;
grant execute on function jyos.is_allowed_user() to anon, authenticated;

-- 2. Customer reviews table (tracks created_at internally, not displayed in UI)
create table if not exists jyos.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references jyos.products(id) on delete cascade,
  author_name text,
  location text not null check (length(trim(location)) > 0),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (length(trim(comment)) > 0),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_created
  on jyos.reviews (product_id, created_at desc);

alter table jyos.reviews enable row level security;

drop policy if exists "Public can view approved reviews" on jyos.reviews;
create policy "Public can view approved reviews"
  on jyos.reviews
  for select
  to anon, authenticated
  using (is_approved = true or jyos.is_allowed_user());

drop policy if exists "Anyone can submit a review" on jyos.reviews;
create policy "Anyone can submit a review"
  on jyos.reviews
  for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and length(trim(location)) > 0
    and length(trim(comment)) > 0
    and is_approved = true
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

grant select, insert on jyos.reviews to anon, authenticated;
grant update, delete on jyos.reviews to authenticated;

-- 3. Seed the 3 initial customer reviews idempotently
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
