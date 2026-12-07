# SBA Print Studio (Sidi Bel Abbès) — Print-on-Demand COD Store

Full-stack Next.js 15 (App Router) + TypeScript + Tailwind CSS storefront for a local thermal-print studio in **Sidi Bel Abbès, Algeria**.

Built for **Netlify** deployment with **Postgres** (recommended: **Supabase** free tier, or Netlify DB).

## Owner / Studio (pre-seeded)
- **Studio:** ?????? ??????? ???????? - ???? ?????? / Studio d'impression thermique - Sidi Bel Abbès
- **Location:** Sidi Bel Abbès, Algeria (???? ??????? ???????)
- **Phone / WhatsApp:** 0674473811
- **Email:** ahmedbousahla@gmail.com
- **Payment:** **Cash on Delivery ONLY (COD)** — ????? ??? ???????? ??? (no CCP/BaridiMob/online payments)

## Features
- Bilingual storefront (**Arabic RTL / French LTR**) + light/dark mode (persisted in `localStorage`)
- 8 seeded products with exact pricing (single price + automatic 5+ pack price)
- Live customizer with SVG mockups, logo upload, custom text, color/size, and live total
- Netlify-safe logo upload (`/api/upload`): Cloudinary (if configured) + automatic compressed Data-URL fallback
- COD checkout (no customer accounts) with Wilaya/Commune delivery fees (58 wilayas seeded)
- Order tracking (`/track`) by order code + phone
- Admin dashboard (`/admin`) with password gate
- One-click **Initialize & Seed Database** button in `/admin/settings`
- Admin settings for studio identity, Cloudinary, SMTP, Discord webhook
- Test buttons: **Send Test Email** and **Send Test Discord**
- Dual-copy printable **A4 receipt** (client/delivery + workshop/archive) at `/admin/orders/[id]/print`
- Discord webhook notifications for new orders/messages
- SMTP email notifications (Nodemailer) for new orders/messages
- Contact form saved to DB + email + Discord

## Tech stack
- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS + shadcn/ui-ready setup (`components.json`, `cn` util)
- Lucide icons
- Postgres (`postgres` / postgres.js) — works with Supabase, Netlify DB, or any Postgres
- Nodemailer (SMTP)
- Netlify (`@netlify/plugin-nextjs`)

## 1) Local setup
> You need Node.js 20+ installed.

```bash
npm install
cp .env.example .env.local
# edit .env.local (DATABASE_URL etc.)
npm run dev
```

Open http://localhost:3000

## 2) Environment variables
See `.env.example`.

Required for DB-backed features:
- `DATABASE_URL` (Postgres connection string — Supabase/Netlify DB/etc.)
- `ADMIN_PASSWORD` (admin login password; default `admin123`)

Optional (can also be set in Admin Settings and saved in DB):
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_UPLOAD_PRESET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`
- `DISCORD_WEBHOOK_URL`
- `NEXT_PUBLIC_BASE_URL`

## 3) Initialize the database (Supabase / Postgres)
1. Create a free Supabase project (or Netlify DB). Copy the Postgres connection string into `DATABASE_URL`. (Supabase: Project Settings > Database > Connection string; for serverless use the pooled/transaction URI.)
2. Start the app and go to `/admin/login` (password = `ADMIN_PASSWORD`).
3. Open `/admin/settings`, paste your `DATABASE_URL` (Supabase/Postgres) in the Database section (or set it in Netlify env), then click **"One-Click Initialize & Seed Database"**.

This creates tables and seeds:
- `store_settings` (owner pre-filled)
- `wilayas` (all 58 wilayas, Sidi Bel Abbès code 22 local rates: 300/200 DA)
- `products` (8 products with exact prices/costs)
- `promo_collections` (3 bundles)
- demo `videos`

SQL files are also included:
- `db/schema.sql`
- `db/seed.sql`

## 4) Netlify deployment
This repo includes `netlify.toml` configured for Next.js.

### Steps
1. Push this project to GitHub.
2. In Netlify: **Add new site > Import from Git**.
3. Build command: `npm run build` (auto from `netlify.toml`)
4. Publish: `.next` (handled by Next.js plugin)
5. Add environment variables in Netlify:
   - `DATABASE_URL`
   - `ADMIN_PASSWORD`
   - (optional) Cloudinary/SMTP/Discord vars
   - `NEXT_PUBLIC_BASE_URL` = your Netlify site URL
6. Deploy.
7. Open `/admin/settings` and click **Initialize & Seed Database** once.

## 5) Admin usage
- `/admin/login` — admin login
- `/admin` — dashboard (orders/messages)
- `/admin/settings` — store settings + DB init + test email/discord
- `/admin/orders/[id]/print` — A4 dual receipt (print both copies on one A4 sheet)

## Product pricing (seeded)
1. Mug: 1,200 DA (5+: 950 DA) — cost 180 DA
2. T-shirt: 2,500 DA (5+: 1,950 DA) — cost 550 DA
3. Cap: 1,800 DA (5+: 1,400 DA) — cost 340 DA
4. Cushion: 2,800 DA (5+: 2,200 DA) — cost 650 DA
5. Phone case: 1,800 DA (5+: 1,350 DA) — cost 350 DA
6. Mousepad: 1,400 DA (5+: 1,050 DA) — cost 250 DA
7. Football jersey: 3,200 DA (5+: 2,400 DA) — cost 700 DA
8. Kids clothes: 2,200 DA (5+: 1,700 DA) — cost 450 DA

## Notes / Netlify constraints
- No file uploads to local disk. `/api/upload` uses Cloudinary when configured; otherwise it accepts/returns compressed Data URLs (client compresses to max 1000px).
- For Gmail SMTP, use a **Google App Password**.
- Discord notifications require a Discord channel webhook URL.

## Security note
The DB connection string you paste into `.env.local` contains credentials. **Do not commit `.env.local`** and do not share it publicly. Rotate the database password if it was exposed.


