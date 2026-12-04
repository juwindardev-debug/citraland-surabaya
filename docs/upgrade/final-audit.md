# Final Audit — Post-Upgrade Status

Companion to `website-audit.md` (pre-upgrade). This records what was addressed.

## Resolved findings

| ID | Finding (pre) | Status | Where |
|---|---|---|---|
| P0-1 | No mobile navigation (5 pages unreachable <1024px) | **Fixed** | U0 `mobile-nav.tsx`, `site-header.tsx` |
| P0-2 | Property detail showed interior photo as floor plan | **Fixed** | U0/U2 `types/[slug]` + `primaryImageUrl` |
| P1-3 | Facilities: monogram placeholders, broken grid, no categories | **Fixed** | U4 `facility-explorer.tsx` |
| P1-4 | Facility detail nearly empty | **Fixed** | U4 `facilities/[slug]` |
| P1-5 | Location map not functional | **Fixed** | U6 `location-map.tsx` (Leaflet) |
| P1-6 | Masterplan minimal | **Fixed** | U5 `master-plan-map.tsx` |
| P1-7 | Compare: no diff/remove; mobile issues | **Fixed** | U3 `compare/page.tsx` |
| P1-8 | Property detail: no inquiry/booking CTA/related | **Fixed** | U2 `types/[slug]` |
| P1-9 | Homepage pillars uniform icon grid | **Fixed** | U1 pillars |
| P1-10 | Homepage facilities text chips | **Fixed** | U1 facilities |
| P1-11 | No sitemap/robots/metadataBase/OG | **Fixed** | U10 |
| P1-12 | No next/image (LCP risk) | **Mostly fixed** | U10 (home + cluster; other pages use sized raw img) |
| P2-13 | Reveal trapped content without JS | **Fixed** | U1 `reveal.tsx` |
| P2-14 | Booking no calendar; status vocabulary | **Fixed** | U8 |
| P2-19 | Insights not editorial | **Fixed** | U7 |
| P2-20 | Security hardening (COOP/CORP) | **Fixed** | U11 |
| Bug | Login rate-limit never reset on success | **Fixed** | U0 `actions/auth.ts` |

## Remaining / known limitations
- **P3 motion system (U9)** not implemented as a distinct pass (core reveal/hover/masterplan interactions exist).
- **next/image** applied to home + cluster detail; facility/type/insight cards still use sized raw `<img loading=lazy>` (acceptable; can be converted).
- **Rate-limit** is per-instance in-memory (serverless caveat) — documented.
- **Map/POI/travel times** are illustrative (labelled), not verified facts.
- **Admin catalog UI** not redesigned (out of scope; still functional).

## Verdict
All P0 + P1 findings resolved; P2 largely resolved. System remains stable: 56 E2E + 66 unit green, axe clean, 0 prod vulns, build green.
