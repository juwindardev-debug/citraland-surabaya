# 12 — M2 Completion Report (Catalog)

> Factual report for Milestone **M2** only. M3–M9 remain **not implemented**.

## 1. What changed & why
Built the property catalog: public browsing (clusters, house types, master plan, compare, favorites)
and admin CRUD for clusters & house types — the core "Product" layer of the site.

## 2. Files created
- Domain: `src/lib/domain/{catalog.ts, compare.ts}` (pure filter/search/sort/compare helpers).
- Validators: `src/lib/validators/catalog.ts` (cluster/house-type schemas, Rupiah integer, slugify).
- Services: `src/lib/services/{catalog.ts, admin-catalog.ts, favorites.ts}`.
- Actions: `src/lib/actions/{admin-catalog.ts, favorites.ts}`.
- UI: `src/components/site/site-header.tsx` (+ footer).
- Public: `src/app/(marketing)/layout.tsx`, `(marketing)/page.tsx` (home), `clusters/{page,cluster-filters}.tsx`,
  `clusters/[slug]/{page,cluster-favorite-button}.tsx`, `types/[slug]/{page,house-type-actions}.tsx`,
  `master-plan/{page,master-plan-map}.tsx`, `compare/page.tsx`.
- Admin: `app/(app)/app/admin/clusters/{page,cluster-form,cluster-row-actions,new/page,[id]/edit/page}`,
  `app/(app)/app/admin/types/{page,house-type-form,house-type-row-actions,new/page,[id]/edit/page}`.
- Favorites: `app/(app)/account/favorites/{page,remove-favorite}` (wired to real data).
- Tests: `tests/unit/{catalog.test.ts, catalog-validators.test.ts}`, `tests/e2e/catalog.spec.ts`.

## 3. Files modified
- `src/app/page.tsx` removed (moved to `(marketing)/page.tsx`).
- `src/app/(app)/layout.tsx` + `src/components/app/app-shell.tsx` (admin nav: Cluster, Tipe Rumah).
- `tests/e2e/smoke.spec.ts` (assertion no longer depends on old placeholder heading).
- `replica/recon/features.csv`.

## 4. Behavior implemented
- **Public catalog** `/clusters`: grid + filter (search q, status, price range), sort
  (newest/price/name), pagination (9/page); only published clusters shown.
- **Cluster detail** `/clusters/[slug]`: hero, price, active types, nearby facilities, favorite toggle.
- **House type detail** `/types/[slug]`: specs (beds/baths/land/build/floors), gallery, favorite + compare.
- **Master plan** `/master-plan`: stylized SVG grid map with clickable cluster pins + accessible list.
- **Compare** `/compare?ids=`: up to 3 types, side-by-side spec table (pure compare helpers).
- **Favorites** (customer) `/account/favorites`: real clusters/types with remove; DB XOR + partial uniques enforced.
- **Admin CRUD** `/app/admin/clusters` & `/app/admin/types`: list, create, edit, publish/toggle, delete;
  unique slugs; RBAC (`requireRole('admin')`); audit on each mutation. Server-side Zod validation.

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ **42/42** (adds catalog 9, catalog-validators 8) |
| `pnpm test:e2e` | ✅ **11/11** (auth 5, catalog 4, smoke 2) — incl. axe a11y on `/`,`/clusters`,`/master-plan` |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **24.8/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ 23 routes |

## 6. Notes / decisions
- House type slug is unique per cluster; public `/types/[slug]` resolves the first active match (fine for demo;
  a future ADR could switch to `/clusters/[slug]/types/[type]` if slugs collide across clusters).
- Images are remote URLs (Unsplash) rendered with `<img>` (documented placeholder imagery). Next/Image CDN
  optimization can be adopted in a later milestone.
- Admin CRUD intentionally minimal (no image upload pipeline; URL fields). Full media pipeline = later.

## 7. Limitations still present
- **M3–M9 not implemented**: facilities directory, location page, insights/news, booking (M4), CRM (M5), premium
  landing choreography (M6), i18n/theme polish (M7), full E2E/perf hardening (M8), deploy (M9).
- Booking CTA on cluster is a placeholder (points to master plan); real booking = M4.
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M3 (Facilities, Location, Editorial)
- Facilities directory (16 categories) + category pages; location & connectivity page (static map + travel times);
  insights (news/promo) list + detail; testimonials; FAQ accordion. Seed content already present.
