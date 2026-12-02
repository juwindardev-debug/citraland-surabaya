# 06 — Roadmap & QA

## Milestones (M0–M9, same cadence as #1–#3)
| Phase | Focus | Deliverable |
|---|---|---|
| **M0** | Fondasi | repo, CI, design tokens (warm luxury), skema DB + migrasi + seed, replica gates wired |
| **M1** | Auth & Roles | Auth.js+Argon2id; customer/agent/admin; layouts; login/register |
| **M2** | Catalogue | clusters + house types CRUD (admin), public catalogue + filter/search/sort, cluster & type detail, master-plan map, compare |
| **M3** | Facilities/Location/Content | facilities directory, location+map, insights (news/promo), testimonials, FAQ |
| **M4** | Lead & Booking (core) | lead form, book-a-visit multi-step (calendar + slots), atomic anti-double-booking, confirmation, my-visits, reschedule/cancel |
| **M5** | Agent & Admin | agent leads pipeline + calendar; admin CRM + funnel analytics (recharts) |
| **M6** | Premium Landing | cinematic hero (Ken-Burns + lazy GSAP/Lenis/3D + fallback), stats count-up, reveals, marquee, editorial sections |
| **M7** | i18n + Theme | next-intl ID/EN across surfaces; next-themes light default + evening dark; AA both |
| **M8** | Hardening & QA | CSP, a11y (axe), Playwright E2E, perf budget, audit |
| **M9** | Deploy & Showcase | Netlify + Neon US, smoke, screenshots, case study |

## QA plan
- **Unit:** slot/capacity math, **idempotency hashing**, lead status transitions, **Rupiah (BigInt)**
  formatting, validators, RBAC, date/slot helpers (Asia/Jakarta).
- **Integration (DB):** lead+booking atomicity (slot full → reject + no orphan); **one-active-visit**
  partial unique; **idempotent retry** (same key ⇒ same result; diff payload ⇒ reject); cancel
  releases capacity once (never <0); reschedule atomic; agent scoping; cluster filter/sort.
- **Concurrency:** N parallel bookings of last capacity unit → exactly one succeeds; counter stays
  `0..capacity`.
- **E2E (Playwright + axe):** landing, catalogue → cluster → type → book a visit → confirmation;
  agent moves lead through pipeline; admin CRUD; a11y on key pages; security headers.
- **Performance:** LCP landing < 2.5s, shared JS < 180 kB, 3D/GSAP lazy verified.
- **Quality gates (replica-skill):** contrast (dark+light), parity (PRD matrix), imgdiff (landing,
  baseline created only once landing exists).

## Definition of Done
Features work on real data; booking integrity proven; RBAC tested; responsive + a11y AA; tests
green; deployed public; docs + screenshots + case study.
