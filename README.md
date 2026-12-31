# Jyo's Signature — Handmade Botanical Soaps & Skincare (SPA)

A responsive React + Vite Single-Page Application for **Jyo's Signature**, handcrafted cold-process herbal soaps, lip balms, hair oils, and botanical care made with natural ingredients and zero harsh chemicals. Powered by **Supabase** (dedicated **`jyos`** PostgreSQL schema, Google OAuth SSO, live catalog & reviews) and deployed on **Cloudflare Workers**.

## Key Features
- **Multi-Product Storefront:** Groups active products into separate sections (**Cold-Process Soaps**, **Lip Balms**, **Hair Oils**, **Body Care**, **Botanical Care**) and automatically hides any category with no active products.
- **Skin-Concern Filtering & Skin Guide:** Interactive filtering, product detail modals with **Details / Reviews** tabs, and a **WhatsApp Order Bag** drawer (`919952965194`).
- **Customer Reviews & Star Ratings:**
  - Sliding 3-at-a-time **Real Skin Stories** carousel with smooth horizontal animation.
  - Hover-to-select 1–5 star rating with a 5-second thank-you celebration animation on 4/5 stars.
  - Enforced UI + DB length limits (`Name: 60`, `Location: 60`, `Review: 500`) with live `x/60` and `x/500` counters.
  - `created_at` is stored in Postgres for ordering/auditing only and is never shown in the UI.
  - Product cards show clickable average star ratings linked directly to each product's reviews tab.
- **Role-Based Family & Admin Panels (Google OAuth SSO):**
  - **Manage Products (`family` + `admin`):** Table view with visibility/type filters, **+ Add Product / Edit Product** form, soft-delete (**Hide**) / **Reinstate**, and a configurable **Most Loved (Hero)** product selector (updates both the hero photo and floating card).
  - **Manage Reviews (`family` + `admin`):** Hide/restore reviews softly or permanently delete them with two-click confirmation.
  - **Manage Team (`admin` only):** Add/remove authorized Google emails and switch roles (`family` / `admin`) with self-lockout protection.
- **Typography & Responsive Design:** Subsetted `Noto Sans` Rupee (`₹`) glyph fallback for clean straight-leg rendering, plus polished tablet and smartphone layouts (including hamburger nav at `860px` and `100dvh`/`94dvh` drawers & modals).
- **Top Status Banner:** Currently displays a **Site Under Construction** banner at the top of the page.
- **New Year 2027 Celebration (time-boxed):** Displays a full-bleed **Happy New Year 2027** launch popup with responsive candlelit soap photography (`public/images/new-year-2027-bg.jpg` for desktop, `public/images/new-year-2027-bg-mobile.jpg` for mobile via `<picture>`), live animated golden fireworks, overlaid golden greeting text, a top greeting ribbon, and lightweight golden sparkle/garland graphics automatically until **00:00 IST on 2nd January 2027**.
- **Security Hardening:** HTTP security headers & CSP via `public/_headers`, email-confirmation checks in RLS helpers, column-level `anon` grants (hiding staff emails in `updated_by`), product image URL validation, review pre-moderation, and a **Cloudflare Worker `POST /api/reviews`** endpoint with **Cloudflare Turnstile** + per-IP rate limiting.

## Supabase Setup (`jyos` Schema)

1. Open **Supabase Dashboard → Project Settings → Data API → Exposed schemas**, add **`jyos`**, and click **Save** *(required for `supabase.schema('jyos')`)*.
2. **Fresh database:** Run [supabase/001_jyos_schema.sql](supabase/001_jyos_schema.sql) in **Supabase Dashboard → SQL Editor**. It creates:
   - `jyos.allowed_users` (seeded team allowlist with `admin` / `family` roles)
   - `jyos.products` (multi-product catalog with soft-delete flags `is_active`, `deleted_at`)
   - `jyos.reviews` (customer reviews with `varchar(60)` / `varchar(500)` limits and 3 seeded reviews)
   - `jyos.is_allowed_user()` and `jyos.is_admin()` `SECURITY DEFINER` helpers + RLS policies
3. **Existing database upgrades (already applied in order):**
   - [supabase/002_products_soft_delete.sql](supabase/002_products_soft_delete.sql) — Adds `product_type`, `is_active`, `deleted_at` and updates public `SELECT` RLS
   - [supabase/003_products_rename_and_reviews.sql](supabase/003_products_rename_and_reviews.sql) — Renames `jyos.soaps` → `jyos.products`, creates `jyos.reviews`, and seeds initial 3 reviews
   - [supabase/004_review_limits_and_admin_roles.sql](supabase/004_review_limits_and_admin_roles.sql) — Enforces `varchar(60)` / `varchar(500)` column & RLS limits and adds `jyos.is_admin()` + admin CRUD policies on `jyos.allowed_users`
   - [supabase/005_review_premoderation.sql](supabase/005_review_premoderation.sql) — Requires admin pre-moderation for public reviews (`is_approved = false`)
   - [supabase/006_security_hardening.sql](supabase/006_security_hardening.sql) — Adds `jyos.is_email_confirmed()` check to RLS helpers, restricts `anon` `SELECT` columns on `jyos.products` (hiding `updated_by`), and adds `products_image_safe_url` check constraint
   - [supabase/007_low_severity_hardening.sql](supabase/007_low_severity_hardening.sql) — Normalizes emails & adds `CHECK` constraints, enforces admin self-lockout protection in RLS, adds server-side product audit trigger, splits `anon`/`authenticated` `SELECT` policies, and revokes `anon` execute on `jyos.is_allowed_user()`
   - [supabase/008_revoke_anon_review_insert.sql](supabase/008_revoke_anon_review_insert.sql) — Grants `service_role` access on `jyos` / `jyos.reviews` and revokes direct `anon`/`authenticated` `INSERT` on `jyos.reviews` (run **after** deploying and testing `POST /api/reviews` with Turnstile)
   - [supabase/009_real_product_catalog.sql](supabase/009_real_product_catalog.sql) — Upserts the real 12-item catalogue (9 cold-process soaps ₹120–₹140, 2 lip balms ₹80, 1 hair oil ₹199) and soft-deletes old placeholder products
   - [supabase/010_most_loved_and_hair_oil_copy.sql](supabase/010_most_loved_and_hair_oil_copy.sql) — Adds `is_most_loved` (initialized to **Multani Mitti**) with atomic `jyos.set_most_loved_product(text)` RPC and updates **Magnetised Hair Oil** description with 4–5 day magnetising benefits

## Local Development

1. Copy your full **Publishable key** (`sb_publishable_...`) from Supabase (**Project Settings → API Keys**) into `.env`:
   ```env
   VITE_SUPABASE_URL=https://adbnvshgcasjxgobxabb.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   > Never put your Supabase **Secret key** (`sb_secret_...`) in `.env` or frontend code.

2. Install and run:
   ```powershell
   npm install
   npm run dev
   ```

## Production Build & Cloudflare Deployment

- **Build command:** `npm run build` (configured in `wrangler.jsonc`)
- **Output directory:** `dist` (`single-page-application` asset handling in `wrangler.jsonc`)
- **Environment variables** (in Cloudflare → Settings → Builds → Variables and secrets):
  - `VITE_SUPABASE_URL` = `https://adbnvshgcasjxgobxabb.supabase.co`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` = your full `sb_publishable_...` key
  - `VITE_TURNSTILE_SITE_KEY` = your Cloudflare Turnstile site key
- **Worker runtime secrets** (in Cloudflare → Settings → Variables and secrets, as **Secrets**):
  - `TURNSTILE_SECRET` = your Cloudflare Turnstile secret key
  - `SUPABASE_SECRET_KEY` = your Supabase `sb_secret_...` key (server-side only; never commit or put in `.env`)

## Project Structure
- `supabase/001_jyos_schema.sql` — Complete fresh-install schema (`jyos.allowed_users`, `jyos.products`, `jyos.reviews`, helpers, RLS, seed data)
- `supabase/002_products_soft_delete.sql` — Migration adding multi-product types and soft delete
- `supabase/003_products_rename_and_reviews.sql` — Migration renaming `jyos.soaps` → `jyos.products` and adding `jyos.reviews`
- `supabase/004_review_limits_and_admin_roles.sql` — Migration enforcing review length limits and adding `jyos.is_admin()` team management policies
- `supabase/005_review_premoderation.sql` — Migration requiring pre-moderation on public reviews
- `supabase/006_security_hardening.sql` — Migration hardening RLS email confirmation, `anon` column grants on `jyos.products`, and safe image URL checks
- `supabase/007_low_severity_hardening.sql` — Migration adding `CHECK` constraints, self-lockout RLS, server-side product audit trigger, split `anon`/`authenticated` policies, and revoking `anon` execute on `jyos.is_allowed_user()`
- `supabase/008_revoke_anon_review_insert.sql` — Final migration revoking direct public review inserts once Worker endpoint is verified
- `supabase/009_real_product_catalog.sql` — Migration loading the real 12-item product catalogue (Melt & Pour soaps excluded for now)
- `supabase/010_most_loved_and_hair_oil_copy.sql` — Migration adding configurable **Most Loved** hero product (`is_most_loved` + RPC) and Magnetised Hair Oil magnetising copy
- `worker/index.js` — Cloudflare Worker handling `POST /api/reviews` (rate limit, Turnstile Siteverify, server-side Supabase insert) and serving static assets via `env.ASSETS`
- `public/images/` — Studio product photos for all 12 active catalogue items (9 cold-process soaps, 2 lip balms, and 1 herbal hair oil)
- `public/_headers` — HTTP security headers and Content Security Policy (allowing `challenges.cloudflare.com`) for Cloudflare static assets
- `src/lib/supabase.js` — Supabase client (`jyosDb = supabase.schema('jyos')`)
- `src/hooks/useAuth.js` — Google OAuth SSO + DB-backed `jyos.allowed_users` check and role loading
- `src/hooks/useCatalog.js` — Live `jyos.products` reader/writer (add, edit, soft-delete/reinstate) with fallback
- `src/hooks/useReviews.js` — Live `jyos.reviews` reader/writer, per-product rating aggregation, and moderation actions
- `src/components/Header.jsx` — Under-construction banner, Google SSO bar, role-based admin menus, and responsive mobile nav
- `src/components/NewYearCelebration.jsx` — Time-boxed **Happy New Year 2027** launch popup (full-bleed festive soap photo, live canvas fireworks, overlaid text) and golden sparkle overlay (auto-expires at `2027-01-02 00:00 IST`)
- `src/components/AdminPanel.jsx` — Table-based **Manage Products** panel (add/edit/hide/reinstate)
- `src/components/ReviewsAdminPanel.jsx` — **Manage Reviews** panel (hide/restore and permanently delete)
- `src/components/TeamAdminPanel.jsx` — Admin-only **Manage Team** panel (`jyos.allowed_users`)
- `src/components/ReviewsSection.jsx` — Sliding review carousel and submission form (hover-to-rate, 5s celebration, `x/60` & `x/500` counters)
- `src/components/ProductModal.jsx` — Product modal with **Details / Reviews** tabs
- `src/components/BagDrawer.jsx` — WhatsApp Order Bag drawer
- `src/data/soaps.js` — Product type metadata, WhatsApp number (`919952965194`), fallback catalog & reviews
- `wrangler.jsonc` — Cloudflare Workers build, SPA asset handling (`./dist`), and preview config
