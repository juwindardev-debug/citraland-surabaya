# Feature Documentation — What Each Area Does

## Global
- **Header**: brand, primary nav (Master Plan, Cluster, Fasilitas, Lokasi, Insights), locale (ID/EN), theme (light/evening), Book a Visit, Account. **Mobile**: hamburger → accessible sheet with all links + locale/theme + CTAs.
- **Footer**: navigation, contact (demo), and the concept disclaimer.

## Homepage
Cinematic hero (Ken-Burns, brass accent) → overhanging stat bar (labelled ilustrasi/demo) → marquee → **4 varied editorial pillars** → featured clusters (type-count from single source) → masterplan teaser → **image-backed facilities** → location + insights → testimonials (demo) → FAQ → deep-green CTA.

## Discovery
- **/clusters**: filter (status/price/sort/search), rich cards (photo, character, price, type-count, status), pagination, empty state.
- **/clusters/[slug]**: cinematic hero, gallery+lightbox, story, house-type cards, nearby facilities, sticky booking + inquiry aside.
- **/types/[slug]**: gallery+lightbox, specs, **honest floor-plan placeholder**, Book CTA, favourite/compare, **real inquiry form**, related types.

## Comparison (/compare)
Select up to 3 types (via type pages); table with sticky labels + **difference highlighting** + **remove** per type; mobile stacked cards; facility count; empty/reset states.

## Facilities
- **/facilities**: category chips + image grid (FacilityExplorer).
- **/facilities/[slug]**: hero, description, **Sorotan (highlights)**, gallery+lightbox, cluster terkait, masterplan link, related facilities.

## Masterplan (/master-plan)
Interactive SVG township: cluster + facility **markers** (hover/focus/tap), filters (all/clusters/facilities), preview card with CTA, always-present accessible list. Illustrative label.

## Location (/location)
**Real Leaflet/OSM map** with township + category-coloured POI markers, category filter, popups; accessible grouped POI list; travel times (ilustrasi); main access; clusters.

## Insights
- **/insights**: featured "Sorotan" article + editorial grid, category filter.
- **/insights/[slug]**: reading layout, related articles, demo disclaimer.

## Booking (/book, /booking/[token])
Calendar day strip (Jakarta) + per-day slots; guest info + consent; real booking (atomic capacity, idempotency, one-active-visit); manage page (reschedule → "Dijadwalkan ulang", cancel). **No fake notifications.**

## Auth / App
Login/register (Argon2id, RBAC); account (visits with status labels, favorites); agent (pipeline, schedule, lead detail); admin (analytics, leads, catalog). Unchanged core; status labels updated.

## Truthfulness
Every illustrative datum (prices, stats, map, POIs, travel times, testimonials, articles) is labelled "ilustrasi/demo". Prices formatted id-ID Rupiah.
