# Jyo's Signature — Cold-Process Herbal Handmade Soaps (SPA)

A React + Vite Single-Page Application for **Jyo's Signature**, handcrafted cold-process herbal soaps made with natural ingredients and zero harsh chemicals, with **Supabase Google OAuth SSO** and WhatsApp ordering.

## Local Development

1. Copy your full **Publishable key** (`sb_publishable_...`) from Supabase (**Project Settings → API Keys**) into `.env`:
   ```env
   VITE_SUPABASE_URL=https://adbnvshgcasjxgobxabb.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   VITE_ALLOWED_EMAILS=
   ```
   > Never put your Supabase **Secret key** (`sb_secret_...`) in `.env` or frontend code.

2. Install and run:
   ```powershell
   npm install
   npm run dev
   ```

## Production Build & Cloudflare Deployment

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables** (in Cloudflare → Settings → Variables and Secrets / Build variables):
  - `VITE_SUPABASE_URL` = `https://adbnvshgcasjxgobxabb.supabase.co`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` = your full `sb_publishable_...` key
  - `VITE_ALLOWED_EMAILS` = *(optional)* comma-separated email addresses

## Project Structure
- `src/data/soaps.js` — WhatsApp number (`919952965194`), shipping threshold, product catalog, skin guide copy, and reviews
- `src/lib/supabase.js` — Supabase client (publishable key) and optional email allowlist helper
- `src/hooks/useAuth.js` — Google OAuth SSO state, session listener, allowlist check, sign-in/out actions
- `src/components/` — `Header.jsx` (top-left user display), `ProductModal.jsx`, `BagDrawer.jsx`
- `src/App.jsx` — Full landing page, interactive catalog, skin guide, and state wiring
- `public/images/` — Product and studio imagery (`aloe.svg` and `charcoal.svg` are placeholder illustrations)
- `wrangler.jsonc` — Cloudflare Workers build, SPA asset handling (`./dist`), and preview config
- `supabase/allowlist.sql` — Optional RLS-protected allowlist table for future backend APIs
