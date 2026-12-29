-- Jyo's Signature — Revoke Direct Anonymous Review Inserts (Issue #7 Final Step)
-- IMPORTANT: Run this AFTER the Cloudflare Worker /api/reviews endpoint is deployed
-- and verified working with Turnstile in production!

drop policy if exists "Anyone can submit a review" on jyos.reviews;

revoke insert on jyos.reviews from anon;
revoke insert on jyos.reviews from authenticated;

-- Allow only the server-side Worker (SUPABASE_SECRET_KEY) to insert public reviews.
-- Admins/family keep SELECT, UPDATE, and DELETE privileges to moderate reviews.
