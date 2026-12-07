# Project Development Rules — Speak Up Step Up

These rules apply to **every prompt and every change** in this repository. Refer to this file and [phase1 prd.md](./phase1%20prd.md) before designing, editing, or implementing any code.

## 1. Zero Assumptions — Clarify First
- **Never assume** unstated product behavior, copy, third-party credentials, CRM field mappings, or open decisions (including PRD §19 `D1`–`D9` and client inputs).
- If any requirement, edge case, UX detail, or infrastructure choice is ambiguous, **stop and ask the user** before implementing.

## 2. Production-Ready From Day 1 (No Shortcuts or Hacks)
- **No shortcuts or mock-ups disguised as production logic:** never use client-only checks where server enforcement is required (RBAC, form validation, spam protection, rate limiting, offer expiry).
- **No hardcoded CMS content:** any user-facing text, offer dates, stats, SEO metadata, navigation, FAQs, testimonials, or media specified for CMS control must come from structured CMS schemas/data, never hardcoded shortcuts.
- **Reliability & idempotency:** external integrations (CRM sync, email notifications, scheduled jobs) must use durable storage + transactional outbox/idempotency keys + exponential backoff retries + visible failure alerting. Never lose or duplicate leads.
- **Security & secrets:** never expose secret/service-role keys in `VITE_*` / `NEXT_PUBLIC_*` variables, client bundles, or Git. Enforce strict server-side auth, least-privilege RBAC, input sanitization, CSP/HSTS headers, and DPDP Act compliance.
- **Performance, SEO & Accessibility:** SSR/SSG initial HTML for all public pages, self-hosted fonts, WebP/AVIF responsive media, semantic landmarks, WCAG 2.1 AA compliance, and CI verification (`typecheck`, `lint`, `test`, `build`).

## 3. Respect System Boundaries & Forward Compatibility
- **Stage A scope:** Public website, full CMS, and one-way website-to-CRM enquiry hand-off. Do not build an internal CRM pipeline, e-commerce cart, or payment gateway.
- **Stage B isolation:** Keep the existing standalone game (`game.html` / `src/game/`) **100% independent and offline-capable** (zero required network/Supabase/CRM dependencies) unless explicitly instructed otherwise.
- **Forward compatibility (Stages B–D):** Design database schemas, user/role models, external reference keys, and URL structures so Stage B (embedded game), Stage C (school/teacher/student portal), and Stage D (orders/tickets/dashboards) extend cleanly without a rebuild.

## 4. Verification Before Reporting Done
- Every code change must pass typechecking, automated tests, and production build checks before being reported complete.
- Never claim a test, check, or external integration passed unless directly executed and observed after the final edit.
