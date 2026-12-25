-- Jyo's Signature — Review Pre-Moderation & Insert Hardening (Issue #7)
-- Run this script once in Supabase SQL Editor on your existing database.

-- 1. Require pre-moderation for all newly submitted customer reviews
alter table jyos.reviews
  alter column is_approved set default false;

-- 2. Update public INSERT policy so anonymous/customer submissions cannot self-approve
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

-- Note: For full bot protection and per-IP rate limiting, consider routing public
-- review submissions through a Supabase Edge Function (or Cloudflare Worker)
-- protected by Cloudflare Turnstile and revoking direct `anon` INSERT on jyos.reviews.
