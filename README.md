# Birthday Surprise Website Builder

A dynamic, reusable, mobile-first **Birthday Surprise Website Builder** built with **React, TypeScript, Vite, Tailwind CSS, React Router**, and **Supabase** (PostgreSQL, Auth, Storage, Row Level Security, and Edge Functions), ready for **GitHub + Vercel + Supabase** production deployment.

---

## 1. Project Overview

- **Public Birthday Experience** (`/` & `/:slug`):
  - **Stage 1 — Welcome Screen**: Romantic backdrop, floating particle effects, personalized greeting, optional background music prompt.
  - **Stage 2 — Secret Password Screen**: Numeric PIN keypad (default PIN hashed on server; never exposed in public frontend code).
  - **Stage 3 — Cinematic Gift Reveal**: Interactive velvet keepsake box with unboxing animation and confetti burst.
  - **Stage 4 — Birthday Celebration**: Interactive layered cake with clickable/flickering candles, floating balloons, and celebration chime.
  - **Stage 5 — Personal Love Letter**: Interactive wax-sealed envelope reveal (left blank initially for you to write in the Admin Studio).
  - **Stage 6 — Memories Gallery**: Responsive photo & video gallery with captions, dates, descriptions, and full-screen Lightbox modal.
  - **Stage 7 — Final Surprise**: Emotional closing message, spotlight media, and hidden keepsake reveal.
- **Admin Dashboard Studio** (`/admin` & `/admin/login`):
  - Overview, General Settings, Theme Editor (6 presets + custom themes), Section Manager (drag-and-drop + mobile Move Up/Down), Content Management, Media Library (Supabase Storage buckets), Music & Sound Manager, Animation Manager, Password & Privacy Settings, Advanced Page Builder, Global & SEO Settings, Responsive Draft Preview (Mobile / Tablet / Desktop), Publishing, Unpublishing, and Version History Rollback.

---

## 2. Required Tools

- Node.js 20+ (and `npm` or `bun`)
- A [Supabase](https://supabase.com) account & project
- A [GitHub](https://github.com) account
- A [Vercel](https://vercel.com) account

---

## 3. Local Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` for the public experience and `http://localhost:3000/admin` for the Admin Builder Studio.

---

## 4. Environment Configuration

Create `.env` locally (never commit `.env` to Git):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
```

If these variables are omitted, the application runs in **Demo Mode** using browser-local preview storage and displays an explicit Demo Mode banner in the dashboard.

---

## 5. Supabase Project Setup & 6. Database Migration Instructions

1. Create a new project in the Supabase Dashboard.
2. Open **SQL Editor** in your Supabase Dashboard.
3. Run the migration files inside `supabase/migrations/` in exact numeric order:
   1. `supabase/migrations/001_initial_schema.sql` — Creates all 12 PostgreSQL tables (`admin_profiles`, `themes`, `website_settings`, `pages`, `sections`, `content_blocks`, `media_library`, `animations`, `music_settings`, `security_settings`, `published_versions`, `activity_logs`).
   2. `supabase/migrations/002_rls_policies_and_rpc.sql` — Enables Row Level Security and creates secure RPCs (`verify_website_pin`, `update_website_pin`, `get_public_site_bundle`, `publish_website_snapshot`, `bootstrap_first_admin`).
   3. `supabase/migrations/003_storage_buckets.sql` — Creates Storage buckets and admin-protected upload policies.
   4. `supabase/migrations/004_seed_default_data.sql` — Seeds initial content for Laboni Ahmed ("Pakhi"), 6 themes, 7 stages, animations, and hashed default PIN.

*(Optional)* Deploy the Edge Function if desired:

```bash
supabase functions deploy verify-pin
```

---

## 7. Storage Bucket Setup

Running `003_storage_buckets.sql` automatically creates and secures these buckets:

- `birthday-images` (10 MB limit — JPEG, PNG, WebP, GIF)
- `birthday-videos` (50 MB limit — MP4, WebM, MOV)
- `birthday-audio` (20 MB limit — MP3, WAV, OGG, AAC)
- `website-assets` (10 MB limit — JPEG, PNG, WebP, SVG, ICO)

---

## 8. Authentication Setup

1. In Supabase Dashboard → **Authentication → Providers**, ensure **Email** provider is enabled.
2. Visit `/admin/login` and select the **First-Time Setup** tab to create your first admin account.
3. The `bootstrap_first_admin` RPC automatically grants `super_admin` access to the very first registered user while locking out any subsequent public sign-ups from claiming admin privileges.
4. *(If email confirmation is enabled in Supabase)* Confirm your email link, then sign in on the **Admin Sign In** tab.

---

## 9. Row Level Security (RLS) Summary

- Draft tables (`website_settings`, `themes`, `pages`, `sections`, `media_library`, `animations`, `music_settings`, `activity_logs`) are **only** readable and writable by authenticated users listed in `admin_profiles`.
- `security_settings.pin_hash` is **never** exposed to public visitors; PIN validation executes server-side inside `verify_website_pin`.
- Public visitors read **only** the latest published snapshot via `get_public_site_bundle()`.

---

## 10. GitHub Repository Setup

```bash
git init
git add .
git commit -m "Initial Birthday Surprise Website Builder"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## 11. Vercel Deployment & 12. Environment Variables

1. Import your GitHub repository in the **Vercel Dashboard**.
2. Framework Preset: **Vite** (`npm run build`, output directory: `dist`).
3. Under **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy! `vercel.json` handles SPA routing so `/admin`, `/admin/login`, and dynamic `/:slug` pages work cleanly on direct load and browser refresh.

---

## 13. Production Testing Checklist

- Sign in at `/admin` and verify `Demo Mode` banner disappears once Supabase env vars are active.
- Update recipient name, theme, love letter, and secret PIN; click **Save Draft**, **Preview**, and **Publish**.
- Open `/` in an incognito browser window to confirm only published content is visible and PIN validation works without exposing credentials.
- Refresh `/admin` directly to verify Vercel SPA routing.

---

## 14. Troubleshooting

- **Blank page or 404 on `/admin` refresh**: Ensure `vercel.json` is committed in the repository root.
- **"Unauthorized" on Admin login**: Verify your user exists in `public.admin_profiles` (or run `bootstrap_first_admin` on an empty table).
- **Uploads failing**: Confirm `003_storage_buckets.sql` ran without errors and your file meets the bucket size/MIME limits.
