# 13 — M3 Completion Report (Facilities, Location & Editorial)

> Factual report for Milestone **M3** only. M4–M9 remain **not implemented**.

## 1. What changed & why
Completed the content layer around the property: facilities directory, location & connectivity,
insights (news/promo), testimonials, and FAQ — using the seed data already in the DB.

## 2. Files created
- Services: `src/lib/services/content.ts` (facilities list/detail+related clusters; articles
  list/detail; testimonials; faqs; facility categories).
- UI: `src/components/ui/accordion.tsx` (Radix Accordion), `src/components/site/testimonial-card.tsx`.
- Pages: `(marketing)/facilities/page.tsx`, `facilities/[slug]/page.tsx`, `location/page.tsx`,
  `insights/page.tsx`, `insights/[slug]/page.tsx`, `faq/page.tsx`.
- Tests: `tests/unit/content.test.ts`, `tests/e2e/content.spec.ts`.

## 3. Files modified
- `src/components/site/site-header.tsx` (nav: Master Plan, Cluster, Fasilitas, Lokasi, Insights; footer links incl. FAQ, Compare).
- `src/app/(marketing)/page.tsx` (home: testimonials + FAQ teaser sections).
- `src/components/site/testimonial-card.tsx` (a11y fix: `role="img"` for star rating).
- `replica/recon/features.csv`.

## 4. Behavior implemented
- **Facilities** `/facilities`: 16 categories grouped; card grid with related-cluster count.
  `/facilities/[slug]`: category, description, related clusters + distance note.
- **Location** `/location`: stylized static map (no external API), travel-time table (illustrative),
  address note, and cluster chips.
- **Insights** `/insights` (+ `?category=news|promo`): article cards; `/insights/[slug]`: full article
  with cover, body, demo disclaimer.
- **FAQ** `/faq`: Radix accordion.
- **Home**: added testimonials (grid) and FAQ teaser.
- All content labelled **ilustrasi/demo**; no unverified official claims.

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ **47/47** (adds content 5) |
| `pnpm test:e2e` | ✅ **16/16** (auth 5, catalog 4, content 5, smoke 2) — incl. axe a11y on facilities/location/insights/faq |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **34.1/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ 28 routes |

## 6. Bug found & fixed
- axe flagged `aria-prohibited-attr`: a `<div aria-label>` with no role on the star rating. Fixed with
  `role="img"` + `aria-hidden` stars. (This was a real a11y defect surfaced by the gate — good catch.)

## 7. Limitations still present
- **M4–M9 not implemented**: booking/prospect system (M4), CRM/analytics (M5), premium landing
  choreography (M6), i18n/theme polish (M7), full hardening (M8), deploy (M9).
- Testimonials rendered as a responsive grid (carousel is optional; can upgrade in M7 polish).
- Location map is schematic (no live map embed); travel times are illustrative.
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M4 (Lead & Booking — core)
- Lead form (source + attribution capture) creating prospects; **Book a Site Visit** multi-step
  (calendar + capacity-limited slots) with **atomic anti-double-booking**, **one active visit per
  lead** (partial unique), **idempotency**; confirmation + reference; customer "My Visits" with
  reschedule/cancel; guest access via hashed token. Concurrency + integration tests.
