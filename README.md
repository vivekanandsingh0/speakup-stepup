# Speak Up Step Up

Production static web application (Vite + TypeScript) for the **Speak Up Step Up** website and interactive speaking game.

## Architecture & Offline Separation

- `index.html` + `src/landing/` — Main landing page (with top navbar **Play game** link to `game.html`), wired to **Supabase** for demo signups, guide download tracking, and optional site content.
- `game.html` + `src/game/` — Interactive speaking game. **100% independent and offline-ready** (zero Supabase or external API calls; runs with local rule-based grammar engine, browser Web Speech API, and `localStorage`).
- `src/lib/` — Typed Supabase client (`supabase.ts`, `database.types.ts`) using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- `supabase/schema.sql` — Postgres tables (`demo_signups`, `guide_downloads`, `site_content`) and Row Level Security (RLS) policies.
- `public/assets/` — Static images and User Guide PDF.
- `tests/` — Vitest unit tests for the grammar engine, leaderboard/storage logic, and Supabase API helpers.

## Supabase Setup

1. Copy `.env.example` to `.env` and fill in your Supabase URL and **publishable** key (never expose secret/service-role keys in `VITE_*` client environment variables):
   ```bash
   VITE_SUPABASE_URL=https://iqoyjfidyzfytrlkbqoh.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
2. Open your Supabase Dashboard → **SQL Editor** and run the contents of `supabase/schema.sql` to create the tables and RLS policies.

## Commands

```bash
npm install
npm run dev        # Start local dev server
npm run test       # Run unit tests (Vitest)
npm run typecheck  # TypeScript check
npm run build      # Typecheck + production bundle into dist/
npm run preview    # Preview production build locally
```

## Deployment

Run `npm run build` and deploy the `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your hosting provider's environment variables. HTTPS is required in production for browser microphone access (`SpeechRecognition`) in `game.html`.
