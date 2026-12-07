# Speak Up Step Up – Phase 1 PRD

**Public website, CMS and CRM demo-enquiry integration (Stage A of the Technical Proposal)**

Version 0.1 (draft for review) · 7 December 2026 · Product owner: Ashish Khurana · Basis: Phase 1 Technical Development Proposal and the current Claude-generated website

## 1. Summary and scope

**What we are building.** A production-ready speakupstepup.com: a multi-page, SEO-friendly, responsive public website, a full CMS so the owner can edit everything without a developer, and a reliable hand-off of every Book a Demo enquiry into the existing CRM, where pre-sales continues.

**Scope decision recorded here.** The Technical Proposal covers four stages (A website + CMS + CRM hand-off, B free game, C school/teacher/student portal, D orders, payments, tickets, dashboards). This PRD covers **Stage A only**, as requested. Stages B to D are out of scope here, but Stage A is designed so they can be added without rework (section 17).

**System boundary (unchanged from the proposal).** The existing CRM owns leads, demo follow-up and pre-sales. The website only collects and forwards enquiries. We do not build a second CRM, online store, cart or payment gateway.

**Recommended technical approach (to be confirmed in a short architecture decision before build).** One codebase: Next.js (server-rendered/static pages) with Payload CMS (editing, drafts, versions, roles, media) on PostgreSQL, behind Cloudflare, hosted in an India region. Reason: Stages C and D need authentication, role-based access and a database anyway, and a single stack avoids a second rebuild. Alternatives (WordPress, Strapi, Sanity) are acceptable if the team prefers; the requirements below do not depend on the choice.

## 2. Goals, non-goals and success measures

**Goals**

1. Every enquiry reaches the CRM exactly once, or is visibly flagged and recoverable. No lost leads.
2. The owner can change any text, image, offer, FAQ, resource or SEO field and publish in under 5 minutes, without a developer.
3. Pages rank and preview well: crawlable separate URLs, correct metadata, structured data, fast on mid-range phones over 4G.
4. Works well on phones, since most Indian school and institute decision-makers will open it on mobile or via WhatsApp links.
5. Production-grade: HTTPS, backups, monitoring, security headers, documented handover.

**Non-goals:** the game (Stage B), logins for schools/students (Stage C), orders and payments (Stage D), blogs at scale, multi-language, online payments, a lead pipeline inside the website.

**Success measures**

| Measure | Target |
| --- | --- |
| Enquiry delivered to CRM within 5 minutes of submit | ≥ 99.5% (the rest flagged and recoverable within 24 hours) |
| Lost or silently dropped enquiries | 0 |
| Duplicate CRM records caused by the website | 0 |
| Lighthouse mobile (key pages) | Performance ≥ 90; Accessibility, Best Practices, SEO ≥ 95 |
| Core Web Vitals (field data, 75th percentile) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 |
| Owner edit-to-live time for a text change | ≤ 5 minutes |
| Demo-form conversion rate, organic traffic, indexed pages | Baseline in the first 30 days, targets set at day 30 (we have no baseline today) |

## 3. Current-state audit of the existing site

I reviewed the existing site (one page, "Home") against the proposal. Findings that drive requirements:

| # | Finding | Consequence |
| --- | --- | --- |
| 1 | Everything is on one URL with anchor links (#idea, #turn, #levels, #plans...). | Search engines see one page. Needs separate pages with their own titles and descriptions (section 5). |
| 2 | The Sign up form has four fields (name, school, city, phone), no validation, a button that does not submit, no consent, no email, no institution type or learner count. | Form must be rebuilt as per section 8. The proposal's fields are the target. |
| 3 | Title is only "Speak Up Step Up – Home"; no meta description, canonical, Open Graph tags, sitemap, robots or structured data. | Full SEO layer needed (section 9). |
| 4 | Hero video is a placeholder ("\[ADD YOUR DEMO VIDEO LINK\]"). | Must not ship with a placeholder. Owner supplies video, or the block is hidden (P0). |
| 5 | Time-limited offer ("Sign up by 15 December 2026") is hard-coded. That date is 8 days away. | Offers must be CMS-managed with start/end dates and auto-expiry, and the site must not advertise an expired offer. |
| 6 | Key content (tense chart, symbols, card images, step certificates) appears to be images with text inside. | Not searchable and weak for accessibility. Needs real HTML text equivalents. Originals must be exported (see 19). |
| 7 | Stats and claims ("about 700 learners", 68/200/7/5) are hard-coded in markup. | Move to CMS fields so they can be updated and kept accurate. |
| 8 | Assets are served from the Claude artifact storage; fonts from Google Fonts at runtime. | Original files must be exported and hosted on our own CDN; fonts self-hosted for speed and privacy. |
| 9 | No privacy policy, terms or consent text; no cookie/analytics decision. | Legal pages and consent are mandatory before collecting enquiries (section 11). |
| 10 | Contact uses a personal address (goldy@speakupstepup.com) and the co-creator’s number. | Confirm; recommend a role inbox (e.g. hello@) forwarding to the team. |
| 11 | App section mentions "Check with Claude". | Confirm the wording and any third-party naming with the owner before it is public. |
| 12 | No skip link, no focus styles reviewed, no 404 page, no favicon set, no social preview image. | Covered in sections 6, 9, 10. |

Good foundations to keep: clear single h1, descriptive alt text on images, mobile-friendly flex layout, strong content (rules, scoring, steps, kit contents), accessible colour pairs on the main text and buttons.

## 4. Users and stakeholders

| User | Need |
| --- | --- |
| **Visitor: principal, school owner, coaching-institute head, college T&P/English head, trainer** | Understand the game quickly, trust it, see the kit, book a demo, or download the guide. |
| **Visitor: individual teacher or parent** | Learn how to play; reach the free game when it launches. |
| **Site owner / editor (Ashish and team)** | Edit content, offers and SEO themselves; see that enquiries arrived. |
| **Pre-sales team (in the existing CRM)** | Receive complete, clean, de-duplicated leads with source information. |
| **Technical administrator (client-named)** | Monitor uptime and sync failures, manage access, backups. |

## 5. Information architecture and URLs

Each page gets its own URL, title, description, canonical and one h1. Slugs are lowercase, hyphenated, English.

| URL | Page | Built from current content |
| --- | --- | --- |
| / | Home | Hero, stats, video, big idea summary, kit highlights, offer banner, demo CTA |
| /about | About | Story, purpose, learning approach, co-creator |
| /how-to-play | How to Play | One time line, seven tenses, how a turn works, scoring, cards, ways to play |
| /steps | Five Steps and Certificates (added vs. the proposal; confirm) | Starter to Star Speaker, completion rule, certificates |
| /for-schools-and-colleges | For Schools and Colleges | Use cases, what your institution gets, kit contents, the app, orientation |
| /free-game | Free Game | Shell now: description, how it will work, notify-me or link; full embed in Stage B |
| /book-a-demo | Book a Free Demo | The enquiry form, what happens next, offer |
| /book-a-demo/thank-you | Confirmation | noindex; used for conversion tracking |
| /resources | Resources and Game Guide | User guide PDF (versioned), FAQs, videos, score sheets |
| /contact | Contact | Details, general enquiry form, map/area served |
| /privacy-policy, /terms | Legal | New; required |
| /404 and /500 | Error pages | Branded, with links home and to Book a Demo |

Global elements: header with CMS-managed navigation and a persistent Book a Demo button, footer with contact and legal links, optional announcement bar, floating WhatsApp/phone shortcut on mobile (P1).

## 6. Functional requirements: public website

Priority: P0 = must ship; P1 = should ship in Phase 1; P2 = later.

| ID | Requirement | Pri |
| --- | --- | --- |
| WEB-1 | All pages in section 5 are live, linked from navigation or footer, and render from CMS content. | P0 |
| WEB-2 | Design carries over the existing look (colours, Poppins/Inter type, layout, imagery). Visual changes only where needed for responsiveness, accessibility or new pages. | P0 |
| WEB-3 | Primary CTA "Book a free demo" is visible on every page, in header and in a section near the bottom. | P0 |
| WEB-4 | Stats strip, step cards, kit contents, scoring table, FAQs and testimonials render from structured CMS fields, not hard-coded markup. | P0 |
| WEB-5 | The seven-tense chart, symbols and the step certificates also exist as real HTML text/tables (or a text alternative beside the image) so the content is indexable and screen-reader friendly. | P0 |
| WEB-6 | Video blocks use a privacy-friendly embed (YouTube no-cookie or self-hosted), lazy loaded with a poster image. If no video URL is set, the block does not render. | P0 |
| WEB-7 | Announcement/offer bar and offer card appear only between their start and end dates (IST) and disappear automatically. | P0 |
| WEB-8 | User guide PDF downloads from /resources with version, date and file size shown. Replacing the file in CMS updates every link. | P0 |
| WEB-9 | Click-to-call and WhatsApp links use tel: and wa.me with a prefilled message (e.g. "Hi, I’d like to know more about Speak Up Step Up"). Email is shown as a link; the address is not exposed to simple scrapers where practical. | P1 |
| WEB-10 | Free Game page ships as a shell with a clear state: "Coming soon" plus optional notify-me (using the same enquiry pipeline with type = game\_waitlist), or a link if the prototype is ready. | P1 |
| WEB-11 | Custom 404/500 pages; broken internal links are caught in CI. | P0 |
| WEB-12 | Cookie/consent banner only if non-essential tracking is used (see section 14). | P1 |

## 7. Functional requirements: CMS

**Principle:** if a human reads it on the site, the owner can edit it in the CMS.

### 7.1 Content model

| Type | Fields (summary) |
| --- | --- |
| **Page** | Title, slug, status (draft/published/scheduled), ordered **blocks**, SEO fields (title, description, canonical override, noindex, OG title/description/image), updated by/at. |
| **Blocks** | Hero, rich text, image + text, stats strip, feature grid, step cards, scoring table, kit contents, video, FAQ list, testimonials, CTA banner, resource list, form (demo / contact), contact card. Editors can add, reorder and remove blocks. |
| **Global settings** | Site name, logo, favicon set, navigation (with order and nesting), footer, contact details, social links, default SEO and social image, tracking IDs, form notification emails, success messages. |
| **FAQ** | Question, answer (rich text), category, order, show on pages (multi-select). |
| **Testimonial** | Quote, name, role, institution, optional photo, consent-to-publish flag, order. |
| **Announcement / Offer** | Title, text, link, start and end datetime (IST), where shown. |
| **Resource** | Title, description, file or video URL, type, version, date, file size (auto), category, published flag. |
| **Media** | File, required alt text, caption, focal point, auto-generated responsive sizes. |
| **Redirect** | From path, to path, type (301/302). Auto-created on slug change. |

### 7.2 CMS requirements

| ID | Requirement | Pri |
| --- | --- | --- |
| CMS-1 | Secure login for editors; roles: **Owner/Admin** (everything, users, settings), **Publisher** (edit and publish), **Editor** (edit, submit for review, cannot publish), **Viewer** (read enquiry log only). Permissions enforced on the server. | P0 |
| CMS-2 | Two-factor authentication available for all users and required for Owner/Admin. Password reset by email; lockout after repeated failures; session timeout. | P0 |
| CMS-3 | Draft, preview, publish, unpublish, and scheduled publish. Preview shows exactly what will go live, on mobile and desktop widths, via an expiring private link that is noindex. | P0 |
| CMS-4 | Revision history per page and global: who changed what and when; compare and restore a previous version. Keep at least the last 25 versions per document. | P0 |
| CMS-5 | Publishing updates the live site within 60 seconds without a redeploy (on-demand cache refresh). | P0 |
| CMS-6 | Media library with drag-and-drop upload. Alt text is required for content images (decorative images are explicitly marked). Images auto-resized and converted to WebP/AVIF; originals kept. | P0 |
| CMS-7 | SEO panel on every page with live character counters, search-result preview and social-card preview; warns on missing/duplicate titles or descriptions. | P0 |
| CMS-8 | **Enquiries log** (read-only for Viewer/Publisher/Admin): reference, time, type, name, institution, city, sync status, last error, retries. Admin can **retry** a failed sync and **export CSV**. | P0 |
| CMS-9 | Rich text is sanitised; pasting from Word/Google Docs is cleaned. Editors cannot inject scripts. Embeds are limited to approved video hosts. | P0 |
| CMS-10 | Redirect manager; slug change on a published page offers/creates a 301 automatically. | P0 |
| CMS-11 | Audit trail of logins, publishes, unpublishes, user/role changes, settings changes and deletions, with editor attribution. | P0 |
| CMS-12 | Warnings: unpublishing or deleting a page that is in the navigation, linked from other pages, or targeted by a redirect shows what will break and asks to confirm. Deleting media that is in use is blocked. | P0 |
| CMS-13 | Content editing screens work on a laptop and are usable on a tablet. | P1 |
| CMS-14 | Review workflow: Editor submits, Publisher approves, with an optional comment. | P1 |
| CMS-15 | Soft delete with 30-day restore for pages, media and resources. | P1 |

### 7.3 CMS edge cases

| Scenario | Handling |
| --- | --- |
| Two editors open the same page | Show who is editing; block or warn before overwriting; never silently lose changes. |
| Editor publishes a broken page | One-click revert to the previous published version (CMS-4). |
| Slug changed after the page is indexed | Auto 301 from the old URL; sitemap and canonicals update. |
| Image uploaded without alt text, or a 20 MB image | Block publish until alt added (or marked decorative); compress, cap at a size limit (e.g. 10 MB) and show a clear error above it. |
| File upload of an unsafe type | Allow-list only (images, PDF, MP4/WebM, common documents); scan; reject others. |
| Scheduled publish while the CMS is down or the time has passed | Job retries on recovery; the page shows "scheduled, overdue" in the list; nothing publishes twice. |
| Offer end date earlier than start date, or timezone confusion | Validation error; all dates displayed and stored with IST/UTC clearly shown. |
| Last Owner deleted or demoted | Prevented; at least one Owner must exist. |
| CMS or database outage | The public site keeps serving the last published pages; the form still stores enquiries (the form handler does not depend on the CMS UI). |
| Replaced resource file | Same public URL keeps working; previous version retained in history. |
| Cache purge fails after publish | Retry; show "published, propagating" status; alert admin after repeated failure. |

## 8. Demo enquiry form and CRM integration

### 8.1 Form fields

Final required fields are confirmed with the CRM team (see 19). Proposed:

| Field | Rules | Required |
| --- | --- | --- |
| Contact name | 2–80 chars; Unicode allowed (Hindi, Marathi etc.) | Yes |
| Phone / WhatsApp | Indian mobile (10 digits, starts 6–9, optional +91 or 0) or valid international number; normalised to E.164 | Yes |
| Email | Valid format; typo hint for common domains (e.g. gmial.com) | Recommended: optional (Decision D2) |
| Institution name | 2–120 chars | Yes |
| Institution type | School, college, coaching/training institute, corporate/training team, other | Yes |
| City and state | City text; state as a list of Indian states/UTs with an "Outside India" option | Yes |
| Designation | Principal, Director/Owner, Head of English/Department, Trainer/Teacher, Administrator, Other | Yes |
| Expected number of learners | Whole number, or ranges (1–50, 51–200, 201–500, 500+), or "Not sure" | Optional |
| Preferred contact method and time | Phone, WhatsApp, email; morning/afternoon/evening; preferred demo date range | Optional |
| Message | Up to 1,000 chars | Optional |
| Consent | Checkbox, unticked by default: agree to be contacted and to the Privacy Policy (linked) | Yes |
| Hidden | Honeypot, form version, page URL, referrer, UTM source/medium/campaign/term/content, device type, submitted time | System |

The contact page form is the same pipeline with type = general and a shorter field set (name, phone or email, message, consent). A visitor must give at least one of phone or email.

### 8.2 Submission flow (recommended; differs slightly from the proposal)

1. Visitor submits. Client and **server** both validate.
2. Server checks spam signals (honeypot, bot-check token, rate limit).
3. Server **saves the enquiry to the website database first** with a unique reference (e.g. SUSU-2026-000123) and an idempotency key.
4. Visitor immediately sees the success state with the reference, what happens next ("Our team will contact you within one working day" if the owner confirms an SLA) and a WhatsApp/phone alternative. Also redirected to /book-a-demo/thank-you for conversion tracking.
5. A background job sends the payload to the CRM with the reference as the external key. On CRM acknowledgement, status becomes **synced**. On failure it retries and, if still failing, becomes **needs attention** and alerts the admin.
6. A notification email (backup channel) goes to the configured team inbox, independent of the CRM.

*Why this differs from the proposal:* the proposal shows success after the CRM confirms receipt. Making the visitor wait on the CRM means a slow or down CRM loses a lead or shows a scary error. Storing first, then syncing, keeps the proposal’s guarantee ("reaches the CRM once; failures visible and recoverable") while protecting the visitor experience. Please confirm (Decision D1).

### 8.3 Integration requirements

| ID | Requirement | Pri |
| --- | --- | --- |
| CRM-1 | Integration method confirmed with the CRM vendor/team: REST API or webhook preferred; documented auth, rate limits, field list, test environment and sample records. | P0 |
| CRM-2 | Field mapping lives in configuration, not scattered in code. Payload carries a schema version. | P0 |
| CRM-3 | Delivery is at-least-once with an idempotency/external reference, so retries never create duplicate CRM leads. If the CRM cannot dedupe on reference, the job first looks the lead up before creating. | P0 |
| CRM-4 | Retry with back-off (e.g. 1 min, 5 min, 30 min, 2 h, 6 h, 24 h, up to about 72 h), then **needs attention**. Admin gets an email alert on the first terminal failure and a daily digest of anything unsynced. | P0 |
| CRM-5 | Manual retry and CSV export of unsynced enquiries from the CMS. | P0 |
| CRM-6 | Credentials held as secrets (never in code or the CMS); token expiry or auth failure raises an alert rather than failing silently. | P0 |
| CRM-7 | **Fallback** if live API access is unavailable: secure scheduled export (CSV/Excel via SFTP or email to a restricted mailbox) or Google Sheet-style import the CRM supports. Agreed in writing before build. | P0 |
| CRM-8 | Each enquiry is tagged with type (demo, general, game\_waitlist), source page and UTM data so pre-sales can see where leads come from. | P0 |
| CRM-9 | CRM sync is one-way (website to CRM) in Stage A. No CRM data is shown on the website. The portal’s converted-customer sync is Stage C/D. | P0 |
| CRM-10 | Sync health visible in CMS: last successful sync time, count of pending and failed items. | P1 |

### 8.4 Form and integration edge cases

| Scenario | Handling |
| --- | --- |
| Double click, refresh or back button after submit | Button disables on first click; idempotency key makes a second POST a no-op returning the same reference. |
| Network drops mid-submit | Entered values are kept on screen; retry uses the same key; clear message with phone/WhatsApp alternative. |
| JavaScript disabled or very slow device | Form still posts via a standard server request and shows the success page (progressive enhancement). |
| CRM down, slow, or returns 5xx | Enquiry already stored; retried per CRM-4; visitor is unaffected. |
| CRM times out but actually created the lead | Retry carries the same external reference; dedupe by reference prevents a second record. |
| CRM rejects the payload (4xx, field too long, invalid value) | Not retried blindly; marked **needs attention** with the CRM’s error text; admin fixes mapping/data and retries. |
| CRM auth token expired or revoked | Detected on first failure; alert; queue holds items until credentials are fixed. |
| Same person submits again | Accepted (never silently discarded). Flagged as a repeat (same phone or email within 30 days) and passed to the CRM with a duplicate flag and the earlier reference. |
| Bot / spam | Honeypot hits are acknowledged but not forwarded; bot-check challenge (e.g. Cloudflare Turnstile, no puzzle for humans); rate limit about 5 submissions per IP per hour; obviously spammy content filtered. |
| Phone typed with spaces, dashes, +91, leading 0 | Normalised; unreadable numbers get a plain-language error. |
| Email typo | Suggest the correction without blocking. |
| Names or institution in Hindi or other scripts, emoji, very long text | Accepted as Unicode; HTML stripped; length limits match the CRM’s limits. |
| Visitor outside India | Allowed; "Outside India" state option; international phone format. |
| Consent box not ticked | Cannot submit; error message explains why. |
| Analytics or ad blocker active | Must not affect submission. Tracking events are secondary. |
| Required field missing | Inline error per field, summary at the top, focus moves to the first error, announced to screen readers. |
| Missing UTM/referrer | Stored as "direct/unknown"; never blocks submit. |
| Confirmation email fails | Does not fail the enquiry; logged and retried. |
| Erasure or correction request from a visitor | Admin can locate by reference, phone or email and delete/anonymise the website copy; CRM copy handled by the CRM owner. |
| Date/time | Stored in UTC; displayed in IST. |

### 8.5 Lead payload (illustrative)

```json
{
  "schema_version": "1.0",
  "external_reference": "SUSU-2026-000123",
  "enquiry_type": "demo",
  "submitted_at": "2026-12-07T10:15:00Z",
  "contact": { "name": "...", "phone_e164": "+91...", "email": null, "designation": "principal" },
  "institution": { "name": "...", "type": "school", "city": "...", "state": "Maharashtra", "expected_learners": "201-500" },
  "preferences": { "contact_method": "whatsapp", "time_window": "morning", "demo_dates": "..." },
  "message": "...",
  "consent": { "given": true, "notice_version": "2026-12-01", "at": "2026-12-07T10:15:00Z" },
  "source": { "page": "/book-a-demo", "referrer": "...", "utm": { "source": null, "medium": null, "campaign": null } },
  "duplicate_of": null
}
```

## 9. SEO requirements

| ID | Requirement | Pri |
| --- | --- | --- |
| SEO-1 | Pages are server-rendered or statically generated; all content and links are in the initial HTML (not dependent on client JavaScript). | P0 |
| SEO-2 | Unique title (about 50–60 chars) and meta description (about 140–160 chars) per page, editable in CMS, with sensible templated fallbacks. | P0 |
| SEO-3 | One h1 per page, logical h2/h3 hierarchy, descriptive anchor text, semantic landmarks (header, nav, main, footer). | P0 |
| SEO-4 | Self-referencing canonical on every page; canonical override in CMS; trailing-slash and www/non-www and http/https all resolve to one version with 301. | P0 |
| SEO-5 | Auto-generated sitemap.xml (published, indexable pages only, with lastmod) and robots.txt that references it. Submitted in Google Search Console and Bing Webmaster Tools. | P0 |
| SEO-6 | Open Graph and Twitter card tags with a per-page image (1200×630 default plus CMS override). Previews verified in WhatsApp, LinkedIn and Facebook since WhatsApp sharing is the main channel. | P0 |
| SEO-7 | JSON-LD structured data: Organization (with logo, contact, sameAs), WebSite, BreadcrumbList, FAQPage (on pages with FAQs), VideoObject (on pages with video), Product/Course-style markup for the kit only if it validates without invented prices or ratings. | P0 |
| SEO-8 | Staging, preview and thank-you pages are noindex and (for staging) password protected. Production is explicitly indexable; a launch check ensures noindex was not carried over. | P0 |
| SEO-9 | Image SEO: descriptive file names, required alt text, width/height set, lazy loading below the fold, WebP/AVIF. Text-in-image content has an HTML equivalent (WEB-5). | P0 |
| SEO-10 | Clean readable URLs per section 5; redirects for any changed URL; custom 404 returns a real 404 status. | P0 |
| SEO-11 | Internal linking: related-page links in each page (e.g. How to Play to Steps to Book a Demo); breadcrumbs on inner pages. | P1 |
| SEO-12 | Local and brand discovery: LocalBusiness/Organization details consistent with a Google Business Profile (if the owner has one), consistent name, address and phone. | P1 |
| SEO-13 | Keyword brief delivered before copywriting: target phrases per page (for example around spoken English games for classrooms, tense learning games, English speaking activities for schools and colleges). Volumes to be validated with a tool; none are assumed here. | P1 |
| SEO-14 | Google Search Console and analytics verified at launch; a 30-day post-launch report on indexing, queries and Core Web Vitals. | P1 |

## 10. Non-functional requirements

**Performance (mobile, simulated mid-range phone on 4G):** LCP ≤ 2.5 s; CLS ≤ 0.1; INP ≤ 200 ms; initial JS kept small (target under 150 KB compressed for content pages); fonts self-hosted with swap and subset; hero image prioritised, others lazy; HTML and assets cached on a CDN; no render-blocking third-party scripts; a performance budget enforced in CI.

**Responsive:** designed and tested at 360, 390, 768, 1024, 1280 and 1440 px, portrait and landscape; no horizontal scroll; touch targets at least 44×44 px; forms use correct input types and mobile keyboards (tel, email); sticky Book a Demo on mobile.

**Accessibility (WCAG 2.1 AA):** keyboard operable with visible focus; skip-to-content link; labels tied to inputs; error messages announced; contrast at least 4.5:1 for text (verify the accent yellow pairings); alt text; captions or transcripts for videos; respects reduced-motion; page language set.

**Browser/device support:** latest two versions of Chrome, Edge, Safari (iOS and macOS), Firefox, Samsung Internet; Android 9+ and iOS 15+ as baseline. Degrades gracefully on older and low-end devices.

**Availability:** public site target 99.9% monthly via static/CDN delivery; form handler and database monitored separately.

**Internationalisation:** English only in Phase 1; content model and URL structure should not block adding Hindi later (P2).

## 11. Security, privacy and compliance

| ID | Requirement | Pri |
| --- | --- | --- |
| SEC-1 | HTTPS everywhere with HSTS; security headers (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame protections). | P0 |
| SEC-2 | Server-side validation and output encoding on every input; protection against XSS, CSRF, SQL injection; dependency vulnerability scanning in CI. | P0 |
| SEC-3 | Secrets in environment/secret manager, never in the repository or CMS; separate staging and production credentials. | P0 |
| SEC-4 | CMS and enquiry-log access follow least privilege; every admin action attributable (CMS-11). | P0 |
| SEC-5 | Personal data on the site is limited to what the form needs (data minimisation). Enquiry PII in the website database is encrypted at rest; transmitted to the CRM only over TLS. | P0 |
| SEC-6 | **Privacy Policy and consent notice** (aligned with India’s Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025) published before launch: what is collected, why, who receives it (the CRM), retention, how to withdraw consent or request correction/erasure, and a contact for grievances. Final text approved by the owner, ideally reviewed by a lawyer. | P0 |
| SEC-7 | Consent is recorded per submission (notice version, timestamp). The form collects no data from children; it is addressed to institution staff. | P0 |
| SEC-8 | Retention rule for the website copy of enquiries: keep reference, status and timestamps; purge personal fields after a set period once synced (proposed 30 days; Decision D5). Unsynced items are retained until resolved. | P1 |
| SEC-9 | Uploads allow-listed, size-limited and scanned; downloads served with correct content types. | P0 |
| SEC-10 | Rate limiting and bot protection at the edge; basic DDoS protection through the CDN. | P0 |
| SEC-11 | A pre-launch security review: OWASP top-10 checklist, header scan, and a check that no secrets or test data are exposed. | P0 |

## 12. Infrastructure, environments and operations

| ID | Requirement | Pri |
| --- | --- | --- |
| OPS-1 | Three environments: local, staging (noindex, password-protected, connected to the CRM **test** instance) and production. | P0 |
| OPS-2 | Code in a repository with CI: lint, type-check, tests, build, link check, accessibility and Lighthouse checks; deploys are one-click or on merge, with instant rollback. | P0 |
| OPS-3 | Client-owned domain and hosting account; DNS managed by the client; hosting in an India region if available. | P0 |
| OPS-4 | Automated daily database backups with at least 14 days retention; media backed up; **a restore test performed and documented** before launch. | P0 |
| OPS-5 | Uptime monitoring (homepage and form endpoint), error tracking, structured logs, and alerts to a named contact. | P0 |
| OPS-6 | Email deliverability: SPF, DKIM and DMARC set up for the sending domain; transactional email provider configured for notifications and confirmations. | P0 |
| OPS-7 | Handover pack: repository access, architecture and data-model notes, CMS user guide for editors (with screenshots), runbook (deploy, rollback, backup/restore, CRM failure handling, adding a user), environment variables list, credentials transferred securely, and a short training session. | P0 |
| OPS-8 | Named client technical administrator and incident contact (per the proposal’s ownership model). | P0 |

## 13. Analytics and tracking

- Choose one analytics tool (Google Analytics 4, or a privacy-friendly alternative such as Plausible). If GA4 or ad pixels are used, show a consent banner and load them only after consent (Decision D4).
- Events: demo\_form\_view, demo\_form\_start, demo\_form\_submit\_success, demo\_form\_error, guide\_download, whatsapp\_click, phone\_click, video\_play, free\_game\_click, outbound link clicks.
- The thank-you page URL is the primary conversion goal.
- UTM and referrer captured into the enquiry (section 8) so lead source reaches the CRM even if analytics is blocked.
- Search Console and Bing Webmaster verified; Core Web Vitals field data reviewed monthly.

## 14. Acceptance criteria

| Area | Pass condition |
| --- | --- |
| Pages | All section 5 pages live on production, in navigation/footer, with unique titles and descriptions; no placeholder text (such as the video placeholder) anywhere. |
| CMS editing | The owner, unaided, edits a headline, swaps an image with alt text, adds an FAQ, creates an offer with an end date, previews, publishes, and sees it live within 60 seconds. Unpublish and restore a previous version both work. |
| Roles | Editor cannot publish; Viewer cannot edit; Admin-only screens are blocked server-side (tested by direct URL/API calls, not just hidden buttons). |
| Form happy path | A valid demo enquiry shows success with a reference, appears once in the CRM with all mapped fields and UTM data, and appears in the CMS log as **synced**. |
| Duplicate safety | 10 rapid double-submits, a refresh and a retry after simulated timeout produce exactly one CRM record. |
| CRM failure | With the CRM disabled, 5 test enquiries are stored, show **pending/needs attention**, alert the admin, and all arrive once after the CRM is restored via auto-retry or manual retry. |
| Spam | Honeypot and rate-limit tests: no spam reaches the CRM; legitimate submissions are not blocked. |
| Validation | Each rule in 8.1 and 8.4 is tested (phones, emails, Unicode, lengths, missing consent); errors are accessible. |
| SEO | sitemap.xml and robots.txt correct; canonical, OG and JSON-LD validate (Rich Results Test, schema validator); WhatsApp/LinkedIn previews show the right image and text; staging is noindex, production is not. |
| Performance | Lighthouse and Web Vitals targets in section 2 met on Home, How to Play, For Schools and Book a Demo (mobile). |
| Accessibility | Automated scan clean (axe) plus manual keyboard and screen-reader pass on the demo form and navigation. |
| Responsive and browsers | Visual check on the device and browser matrix in section 10 with no layout breaks. |
| Security | Security checklist (SEC-11) passed; headers grade A or equivalent; no secrets in the repository. |
| Recovery | Backup restore test performed from a real backup and documented. |
| Handover | Editor guide, runbook and credentials delivered; the client technical administrator completes one deploy-rollback and one restore drill. |

## 15. Launch checklist

1. Owner approves all copy, images and the Privacy Policy; the demo video is added or the block is removed.
2. All original assets exported from the current artifact and uploaded to the media library with alt text.
3. CRM production credentials loaded; one live test enquiry created and then marked as test in the CRM.
4. DNS cut-over plan (TTL lowered in advance); SSL verified; www/non-www and http redirects verified.
5. Remove noindex from production; verify robots.txt and sitemap.
6. Submit sitemap in Search Console; confirm analytics events fire.
7. Confirm the time-limited offer end date is entered in the CMS (the current 15 December 2026 date is hard-coded today).
8. Monitoring and alert recipients confirmed; backup job has run at least once.
9. A named person watches the enquiry log and CRM for the first 48 hours.

## 16. Out of scope for this PRD

Game and its rules engine (Stage B); school/teacher/student accounts, certificates, results (Stage C); orders, payments, tickets, dashboards (Stage D); a new CRM or sales pipeline; online kit sales or payments; WhatsApp/SMS automation or paid third-party subscriptions unless separately approved; native apps; multi-language content; a full blog or content-marketing engine; paid advertising set-up.

## 17. Forward compatibility with Stages B to D

- The same codebase and database will host the portal, so there is no second authentication system or migration later.
- CMS roles and the audit trail are built on a general user/role model that can extend to Zonal Admin, Sales Executive, School Admin, Teacher and Student.
- The enquiry reference and CRM external-key pattern is reused for the converted-customer sync (institution matched by CRM customer ID).
- The Free Game page and navigation slot exist now; the game embeds in Stage B without a redesign.
- Game steps, scoring and card content are kept as structured data (the five Steps already are in the site’s content), so the website and game read from one source.
- Public pages never expose student data; privacy-by-default carries into Stage C.

## 18. Risks and dependencies

| Risk or dependency | Impact | Mitigation |
| --- | --- | --- |
| CRM API, auth or test access not available early | Blocks the core hand-off | Confirm contact and method first; agreed fallback (CRM-7); build against a mock until access arrives. |
| Original assets (logo, charts, certificate images, PDF) not available | Delays; poor image quality | Owner exports originals now; otherwise re-create from the current files. |
| Content not final (video, FAQs, testimonials, About story) | Launch delay or placeholder content | Content freeze date; hide empty blocks rather than ship placeholders. |
| Privacy policy and consent wording not approved | Cannot legally collect enquiries | Draft early; owner/lawyer approval before launch. |
| Spam or bot floods | Pollutes the CRM | Layered controls in 8.4; flagged-not-forwarded handling. |
| SEO expectations (rankings are not instant) | Perceived underperformance | Technical SEO at launch, measurement from day 30, content plan afterwards. |
| Offer deadline of 15 December 2026 | Launch may land after it | Decide whether to extend the offer or launch with it already expired in the CMS. |
| Single admin dependency | Operational risk | At least two Owner accounts and a named technical administrator. |

## 19. Open decisions and inputs needed

**Decisions**

| ID | Question | My recommendation |
| --- | --- | --- |
| D1 | Show success after the enquiry is saved (then sync to CRM), or only after the CRM confirms? | Save first, then sync (section 8.2). |
| D2 | Is email required on the demo form? | Optional; phone is the mandatory contact since most follow-up will be by call or WhatsApp. |
| D3 | Do general Contact enquiries and game-waitlist sign-ups also go to the CRM, tagged by type? | Yes, tagged, so there is one inbox. |
| D4 | Analytics tool and consent banner approach? | Privacy-friendly analytics or GA4 behind consent. |
| D5 | Retention period for the website copy of enquiry data? | 30 days after successful sync. |
| D6 | Confirm the added /steps page and the Free Game page shell for Phase 1. | Yes to both. |
| D7 | Hosting and CMS choice, subject to the CRM’s capabilities and budget. | Section 1 recommendation, confirmed by a short architecture note. |
| D8 | Contact details: keep a personal email and phone, or use role-based ones? | Role-based inbox and a team number or WhatsApp Business. |
| D9 | Response-time promise shown after submission (for example within one working day)? | Only if the team can commit to it. |

**Inputs needed from the client**

1. CRM name, technical contact, API/webhook documentation, test credentials, sample records, and the exact fields it can accept.
2. Domain and hosting access; named technical administrator; initial Owner accounts (at least two).
3. Original brand files (logo, Tricks logo, tense chart, symbols, card and certificate images) and the current PDF user guide.
4. Final copy for About, FAQs, testimonials (with permission), the demo video, and the Resources list.
5. Offer details and dates.
6. Approved Privacy Policy, Terms and consent wording.
7. Social and business profiles (LinkedIn, Google Business Profile, YouTube) for structured data and footer links.
8. Confirmation of the claims shown publicly (for example the learner count) and of the "Check with Claude" wording.
