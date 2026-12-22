# Jyo's Signature — Cold-Process Herbal Handmade Soaps (SPA)

A React + Vite Single-Page Application for **Jyo's Signature**, handcrafted cold-process herbal soaps made with natural ingredients and zero harsh chemicals, with **Supabase Google OAuth SSO**, a **Family Admin Panel**, and a dedicated **`jyos`** PostgreSQL schema.

## Supabase Setup (`jyos` Schema + Allowlist)

1. Open **Supabase Dashboard → SQL Editor** and run [supabase/001_jyos_schema.sql](supabase/001_jyos_schema.sql).
   - Creates the `jyos` schema, `jyos.allowed_users` table (allowlist), `jyos.soaps` table (live catalog & curing status), and RLS policies.
2. Open **Supabase Dashboard → Project Settings → Data API → Exposed schemas** and add **`jyos`**, then click **Save**.
   *(Required for the browser client to access `supabase.schema('jyos')`.)*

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

- **Build command:** `npm run build` (also configured in `wrangler.jsonc`)
- **Output directory:** `dist` (configured via `wrangler.jsonc` with `single-page-application` routing)
- **Environment variables** (in Cloudflare → Settings → Builds → Variables and secrets):
  - `VITE_SUPABASE_URL` = `https://adbnvshgcasjxgobxabb.supabase.co`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` = your full `sb_publishable_...` key

## Project Structure
- `supabase/001_jyos_schema.sql` — Domain schema (`jyos`), `allowed_users`, `soaps`, seed data, and RLS policies
- `src/lib/supabase.js` — Supabase client (`jyosDb = supabase.schema('jyos')`)
- `src/hooks/useAuth.js` — Google OAuth SSO + DB-backed `jyos.allowed_users` check
- `src/hooks/useCatalog.js` — Live `jyos.soaps` reader/updater with static fallback
- `src/components/AdminPanel.jsx` — Family Admin Panel for editing price, stock status, curing label, and description
- `src/components/Header.jsx` — Top-left Google SSO greeting, **Manage Soaps**, and **Sign out**
- `src/components/ProductModal.jsx` & `src/components/BagDrawer.jsx` — Product modal and WhatsApp Order Bag
- `src/data/soaps.js` — WhatsApp number (`919952965194`), fallback catalog, and stock status labels
- `wrangler.jsonc` — Cloudflare Workers build, SPA asset handling (`./dist`), and preview config
