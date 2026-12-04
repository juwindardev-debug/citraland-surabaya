# Changelog — Premium Township Experience Upgrade

All work on branch `feat/upgrade-u0`. Production (`main`) intentionally untouched until preview approval.

## Phase 1 — Planning (commit 95ef874)
- Added `docs/upgrade/`: website-audit, benchmark-research, requirements, proposed-architecture, design-direction, implementation-roadmap, qa-strategy.

## U0 — Fondasi + P0 (commit 74c9646)
- **Accessible mobile navigation** (Radix Dialog sheet): hamburger, focus trap, Esc, locale/theme switch, Book/Account; shared `nav-items.ts`. Fixes P0 (nav was hidden <1024px with no mobile menu → 5 pages unreachable).
- **Honest floor plan**: property detail separates house photo (new `primaryImageUrl` from gallery) from floor plan; `floorPlanUrl` reserved for real plans (seed null) → labelled placeholder. No more passing an interior photo as a floor plan.
- **Bug fix**: login rate-limit counter never reset on success (reset ran after `signIn`, which throws `NEXT_REDIRECT`); now reset on the success path.

## U1 — Homepage storytelling (562788b)
- 4 pillars with distinct editorial compositions (was uniform icon grid); facilities as image-backed editorial grid (was text chips); per-stat "ilustrasi/demo" labels; **Reveal progressive enhancement** (visible without JS; only below-fold animates).

## U2 — Cluster gallery + property detail (09214bc)
- Reusable accessible **Gallery + lightbox**; cluster detail gallery + localized status; property detail: gallery/lightbox, labelled floor-plan, **Book CTA**, **real inquiry form**, related types; shared `LeadForm`; `getRelatedHouseTypes`.

## U3 — Comparison (30d937d)
- Diff-highlight per row, per-type **remove**, mobile stacked-card layout, facility count; pure `rowDiffers()` + unit tests.

## U4 — Facilities (51ca671)
- Additive migration `0001`: `facilities.highlights/gallery/map_x/map_y`.
- Client **FacilityExplorer** (category chips + image grid); rich facility detail (hero, highlights, gallery/lightbox, related, masterplan link). Seed enriched with imagery/descriptions/coords.

## U5 — Interactive masterplan (0b9284f)
- SVG ground plane + real cluster & facility **marker buttons**, filters, preview card, always-present accessible fallback list; illustrative label.

## U6 — Location map (6bc413e)
- **Leaflet + OpenStreetMap** real map (open-source, no API cost); POI markers + category filter + popups; accessible grouped POI list; illustrative label. New deps: `leaflet`, `@types/leaflet`.

## U7 — Insights editorial (61a9f91)
- Featured "Sorotan" article + editorial grid; reading layout; related articles; 5 articles with multi-paragraph demo bodies; `getRelatedArticles`.

## U8 — Booking calendar + statuses (298bbe6)
- Jakarta calendar day strip + per-day slots; honest status labels (Pending/Terjadwal/Terkonfirmasi/**Dijadwalkan ulang**/Selesai/Dibatalkan) via `visitStatusLabel`; reschedule stamps `rescheduledAt`. Additive migration `0002`: `visits.rescheduled_at` only. Integrity harness still 13/13.

## U10 — SEO + performance (30fc0da)
- `metadataBase`, canonical, OpenGraph/Twitter, robots configurable (`NEXT_PUBLIC_ALLOW_INDEX`, noindex default); `app/sitemap.ts` + `app/robots.ts`; `next/image` on homepage & cluster detail (+remotePatterns); preconnect.

## U11 — Security hardening (7849d2f)
- COOP/CORP + X-Permitted-Cross-Domain-Policies; `pnpm audit --prod` = 0 vulns.

## Quality
- 66 unit tests (was 63) · 56 E2E (was 36) · axe clean · build green · perf-guard OK · booking integrity 13/13.

## Deferred (not done)
- U9 motion system (polish; core interactions already animated).
- U12 live deploy (held pending approval; preview-first policy).
- Local screenshots for U2–U10 (session image-quota limit); live screenshots to be captured post-preview.
