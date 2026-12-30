-- Jyo's Signature — Configurable Most Loved Product & Magnetised Hair Oil Description
-- Run this script once in Supabase Dashboard -> SQL Editor.

-- 1. Add is_most_loved column to jyos.products (at most one product can be marked true)
alter table jyos.products
  add column if not exists is_most_loved boolean not null default false;

create unique index if not exists idx_products_single_most_loved
  on jyos.products (is_most_loved)
  where is_most_loved = true;

-- Initialize Multani Mitti as Most Loved only if no product is currently marked
update jyos.products
set is_most_loved = true
where id = 'multani-mitti'
  and not exists (
    select 1 from jyos.products where is_most_loved = true
  );

-- Allow anonymous storefront visitors to read is_most_loved
grant select (is_most_loved) on jyos.products to anon;

-- 2. Atomic RPC for family/admin roles to switch the Most Loved hero product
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

revoke all on function jyos.set_most_loved_product(text) from public, anon;
grant execute on function jyos.set_most_loved_product(text) to authenticated;

-- 3. Update Magnetised Hair Oil description to include 4-5 day magnetising benefits
update jyos.products
set
  cure_time = 'Slow herbal infusion · 4–5 days magnetised',
  summary = 'Small-batch herbal hair oil infused with 10 botanicals and placed between strong magnets for 4–5 days to support deeper scalp absorption, circulation, and stronger roots.',
  why_love = 'After slow herbal infusion, each bottle is placed between strong magnets for 4–5 days—a traditional magnetising step believed to energise the oil, enhance scalp micro-circulation, improve nutrient absorption into hair follicles, and promote thicker, healthier-looking hair without mineral oil or silicones.'
where id = 'magnetised-hair-oil';
