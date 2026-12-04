# Architecture — Implementation Summary

The stack is unchanged from the pre-upgrade architecture (Next 16 App Router / RSC, Drizzle, Auth.js v5, Tailwind v4 tokens). This document records the **additive** structural changes made during the upgrade.

## New data / services
- **Migrations (additive only, reversible):**
  - `0001_modern_maria_hill.sql` — `facilities.highlights jsonb`, `facilities.gallery jsonb`, `facilities.map_x numeric`, `facilities.map_y numeric`.
  - `0002_mysterious_aqueduct.sql` — `visits.rescheduled_at timestamptz`.
  - No columns/enums removed. Visit-status enum unchanged (status vocabulary derived in `domain/lead`).
- **Services:**
  - `catalog.ts`: `HouseTypeCard.clusterId`; `ClusterDetail.gallery[]`; `getRelatedHouseTypes()`; `listAllHouseTypeSlugs()` (sitemap); `primaryImageMap()`; `facilityCountByCluster()` (compare).
  - `content.ts`: `getFacilityBySlug` (highlights/gallery/coords), `getRelatedFacilities()`, `listMasterplanFacilities()`, `getRelatedArticles()`.
  - `booking.ts`: `rescheduleVisit` stamps `rescheduledAt`; `VisitView.rescheduledAt`.

## New domain (pure, tested)
- `domain/location.ts` — illustrative POIs/travel/access.
- `domain/lead.ts` — `visitStatusLabel`, `isActiveVisitStatus`, `jakartaDateKey`, `formatJakartaDateLabel`.
- `domain/compare.ts` — `rowDiffers`.

## New components
- `components/site/mobile-nav.tsx`, `nav-items.ts`, `lead-form.tsx` (shared).
- `components/ui/gallery.tsx` (accessible lightbox).
- `components/facilities/facility-explorer.tsx`.
- `components/location/location-map.tsx` (Leaflet, client-only, lazy).
- Masterplan rewritten as rich interactive SVG (`master-plan-map.tsx`).

## SEO / infra
- `lib/seo.ts` (SITE_URL/NAME/ALLOW_INDEX/description).
- `app/sitemap.ts`, `app/robots.ts`.
- Root layout: metadataBase, canonical, OpenGraph/Twitter, preconnect.
- `next.config.ts`: `images.remotePatterns` (Unsplash) + COOP/CORP/X-Permitted-Cross-Domain-Policies.

## Dependencies added
- `leaflet` (+ `@types/leaflet` dev). Open-source, no API key/cost. No framework/DB/auth changes.

## Deploy note
Netlify Image CDN handles `next/image` optimization for remote Unsplash URLs (remotePatterns configured). Maps use public OSM tiles (no key). `NEXT_PUBLIC_ALLOW_INDEX` toggles indexing.
