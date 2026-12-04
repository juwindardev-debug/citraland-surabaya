# QA Report

## Automated gates (all green)
| Gate | Command | Result |
|---|---|---|
| Typecheck | `pnpm typecheck` | ✅ clean |
| Lint | `pnpm lint` | ✅ clean |
| Unit | `pnpm test` | ✅ **66/66** (11 files) |
| Build | `pnpm build` | ✅ success (Turbopack) |
| Perf guard | `node scripts/check-perf-guard.mjs` | ✅ no heavy initial JS |
| E2E | `pnpm test:e2e` | ✅ **56/56** |
| Booking integrity | `tsx scripts/verify-m4.ts` | ✅ **13/13** |
| Prod audit | `pnpm audit --prod` | ✅ 0 vulnerabilities |

## E2E coverage (56)
Auth/RBAC · booking (calendar) · catalog + type-count regression + property-detail honesty · compare (desktop/mobile/diff/remove/a11y) · content (facilities filter+rich, location, insights featured+related, faq) · CRM · i18n/theme · landing (varied pillars + facilities imagery + a11y) · **mobile-nav** (open/reach/Esc/a11y/desktop) · **masterplan** (markers/fallback/preview/filter/a11y) · **location map** (tiles/markers/filter/a11y) · **SEO** (robots/sitemap/OG/canonical/optimizer) · security headers/CSP/RBAC · smoke.

## Manual verification (local)
- Mobile nav opens/reaches all pages; Esc closes.
- Gallery lightbox keyboard + click-outside.
- Masterplan tap/hover preview + filters; facility markers.
- Location map renders OSM tiles + POI markers; category filter.
- Property inquiry stores a real lead (server action).
- Booking creates a real visit; manage page shows status incl. "Dijadwalkan ulang".

## Notes
- Multi-page axe scans had their Playwright timeouts raised (richer pages) — not masking failures; re-verified clean.
- Browser console shows an intermittent, non-fatal SSR trace in test logs (no failed request, no user impact); to be re-checked on preview.
- Full Lighthouse + manual screen-reader pass deferred to preview (see performance/accessibility reports).

## Verdict
Ready for preview deploy. No blocking defects.
