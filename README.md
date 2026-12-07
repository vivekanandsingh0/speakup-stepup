# Speak Up Step Up

Production-grade web platform for **Speak Up Step Up** (Phase 1 / Stage A), built with **Next.js App Router + Payload CMS v3 + Supabase PostgreSQL**, while keeping the standalone offline practice game (`game.html`) 100% independent.

## Architecture

- **Public Website & CMS (`src/app/`, `src/cms/`, `src/payload.config.ts`)**
  - Server-rendered public routes (`/`, `/about`, `/how-to-play`, `/steps`, `/for-schools-and-colleges`, `/free-game`, `/book-a-demo`, `/book-a-demo/thank-you`, `/resources`, `/contact`, `/privacy-policy`, `/terms`, `404`, `500`, `sitemap.xml`, `robots.txt`).
  - Embedded Payload CMS v3 at `/admin` backed by Supabase PostgreSQL (`DATABASE_URI`), with 4-role RBAC (`owner_admin`, `publisher`, `editor`, `viewer`), 2FA (`otpauth`), 25+ revisions, scheduled publishing, WebP/AVIF media variants, 301 redirect manager, audit trail, and on-demand cache revalidation.
- **Demo Enquiry & CRM Outbox (`src/lib/enquiries/`, `src/app/api/enquiries/`)**
  - Progressive-enhancement forms (works even without JavaScript), E.164 phone normalization (`libphonenumber-js`), Cloudflare Turnstile + honeypot + IP rate limiting, sequential `SUSU-YYYY-NNNNNN` references, idempotency keys, 30-day duplicate flagging, durable CRM outbox retry worker (`/api/cron/crm-sync`), backup email notifications, and admin CSV export / retry endpoints.
- **Standalone Offline Game (`game.html`, `src/game/`, `vite.game.config.ts`)**
  - Built independently into `public/game.html` and `public/game-assets/`. Zero network, Supabase, or CMS runtime dependencies.

## Environment & Database Setup

1. Copy `.env.example` to `.env` and set your **Supabase PostgreSQL `DATABASE_URI`**, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, and CRM/Email/Turnstile secrets. Never expose secret keys in `NEXT_PUBLIC_*` or commit `.env`.
2. Install dependencies & run seed to populate initial CMS pages, globals, offer, FAQs, and User Guide resource:
   ```bash
   npm install
   npm run seed
   ```
3. Visit `/admin` to create the first `owner_admin` account and enable 2FA.

## Commands

```bash
npm run dev         # Start Next.js + Payload CMS dev server
npm run test        # Run Vitest unit tests (game engine + enquiry/CRM + offers)
npm run typecheck   # TypeScript verification
npm run lint        # ESLint check
npm run build:game  # Build standalone offline game into public/game.html
npm run build       # Build game + production Next.js + Payload bundle
npm run start       # Run production server
npm run crm:sync    # Run CRM outbox retry worker manually
```
