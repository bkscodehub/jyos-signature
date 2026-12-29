-- Jyo's Signature — Revoke Direct Anonymous Review Inserts (Issue #7 Final Step)
-- IMPORTANT: Run this AFTER the Cloudflare Worker /api/reviews endpoint is deployed
-- and verified working with Turnstile in production!

-- Allow the server-side Worker (service_role / SUPABASE_SECRET_KEY) to access jyos and insert reviews.
grant usage on schema jyos to service_role;
grant select, insert, update, delete on jyos.reviews to service_role;

-- Revoke direct public inserts so only the Worker can submit public reviews.
drop policy if exists "Anyone can submit a review" on jyos.reviews;

revoke insert on jyos.reviews from anon;
revoke insert on jyos.reviews from authenticated;

-- Admins/family keep SELECT, UPDATE, and DELETE privileges to moderate reviews.
