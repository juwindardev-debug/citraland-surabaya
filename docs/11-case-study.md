# CitraLand Surabaya — Case Study (Portfolio Project #4)

> **Independent concept redesign** of the CitraLand Surabaya township website — an unofficial
> portfolio project. Not commissioned by, affiliated with, or endorsed by CitraLand or Ciputra Group.
> All figures, prices, availability, testimonials, and statistics are **illustrative/demo**.

## 1. The brief
Build a premium township/developer experience for the brand **CitraLand Surabaya**: a cinematic,
editorial public site (master plan, clusters, house types, facilities, location, insights) plus a
**real prospect & site-visit booking system** with an agent CRM and admin funnel analytics. The
original site is the domain reference; the design, architecture, and systems are original.

## 2. What it does
**Visitor** — cinematic landing, interactive master plan, cluster catalogue (filter/search/sort),
house-type detail (specs, gallery, compare), facilities directory, location & connectivity, insights,
FAQ, and **Book a Site Visit** (guest-capable).

**Customer** — account, "My Visits" (view/cancel), favorites.

**Agent** — scoped lead pipeline (status transitions + history + notes), visit schedule day-view
(confirm/complete/cancel).

**Admin** — funnel analytics (lead→visit→won, by source/status, avg response, stale, agent
performance — recharts), lead monitor + assignment, cluster/type CRUD.

## 3. The hard part — booking integrity
Bookings must never over-book, never duplicate on retry, and never leak capacity. Implemented in SQL
(ADR-0003), verified by a harness (`scripts/verify-m4.ts`, 13/13):
- **Atomic capacity**: `UPDATE visit_slots SET booked_count = booked_count + 1 WHERE id=$1 AND
  is_active AND booked_count < capacity RETURNING id` inside a transaction → 0 rows ⇒ reject + rollback.
- **One active visit per lead**: partial unique index `visits_one_active_per_lead` (history preserved).
- **Idempotency**: `idempotency_keys` (unique key + sha256 payload) → same key+payload replays; diff
  payload rejected.
- **Cancel/reschedule**: transactional, capacity released exactly once, never negative.
- **Concurrency**: 12 parallel bookings on a capacity-1 slot → exactly 1 success, 11 rejected.
- **Guest access**: 32-byte token, stored as **sha256 hash** with expiry → `/booking/[token]`.

## 4. Architecture
Next.js 16 (App Router, Turbopack) · React 19 · Tailwind v4 (OKLCH) · Drizzle + Neon (US-East) ·
Auth.js v5 + Argon2id · Zod · next-intl (cookie ID/EN) · next-themes (light + evening dark) ·
recharts · Radix/cva · embla · tanstack-table · RHF · cmdk · vaul · react-day-picker · TanStack Query ·
motion/GSAP/Lenis (landing, lazy). **18-table** schema with CHECK constraints + partial unique indexes.

## 5. Design system — "Warm Architectural Luxury"
Forest green + sandstone/ivory + brass, editorial serif (Fraunces) + Inter. Light-first with an
"evening" dark theme. **Every text/UI token pair is WCAG-AA gated in both themes** (replica contrast
tool). Cinematic hero (Ken-Burns + parallax), count-up stats, IO+CSS reveals.

## 6. Quality evidence
| Area | Result |
|---|---|
| Unit/integration | **63/63** |
| E2E (Playwright + axe) | **35/35** (incl. a11y sweep + security) |
| Booking integrity harness | **13/13** (concurrency proven) |
| Typecheck / Lint | 0 / 0 |
| Prod audit | **0 vulnerabilities** |
| Contrast (light + dark) | 0 failing AA |
| Perf guard | no GSAP/Lenis in initial JS of key pages |
| Feature parity vs PRD | **~83/100** |

## 7. Performance engineering
GSAP + ScrollTrigger + Lenis are **not** in the initial JS — `ScrollFX` mounts via
`next/dynamic({ssr:false})`; verified by `scripts/check-perf-guard.mjs` across `/`, `/clusters`,
`/book`, `/login`, `/app/agent`. Hero is CSS Ken-Burns + transform parallax; reduced-motion respected.

## 8. Lessons applied (from #1–#3)
Neon US-East colocation; env in Netlify "Live app"; `SECRETS_SCAN_OMIT_KEYS="AUTH_URL"`; `.npmrc`
public-hoist for pnpm; site Public; `AUTH_URL` must match the site. Server-side RBAC + SQL-scoped
agent access; audit log; per-instance rate limiting.

## 9. Status
Feature-complete through **M8 (hardening & QA)**; deployment artifacts ready (`netlify.toml`,
`.npmrc`, `scripts/seed-remote.ps1`, `smoke-live.ps1`, `live-booking.mjs`, `screenshots.mjs`,
`docs/10-deploy-guide.md`). Go-live (M9) requires the owner's Neon/Netlify credentials; screenshots in
`docs/screenshots/` were captured from the production build locally.

## 10. Demo accounts (password `Password123!`)
`admin@citraland.test` · `agent@citraland.test` · `buyer@citraland.test`
