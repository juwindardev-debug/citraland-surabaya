# Design System — Usage Reference

Implements the "Warm Architectural Luxury, Deepened" direction (see `design-direction.md`). Tokens live in `src/app/globals.css` (`@theme`), verified WCAG-AA in light + evening dark.

## Color roles
- `--color-bg` ivory / `--color-surface`,`-2` sandstone — canvases.
- `--color-fg` forest-charcoal text; `--color-muted` secondary.
- `--color-primary` forest green — primary actions, brand mark, CTA band.
- `--color-accent`/`--color-accent-text` brass — eyebrows, prices, links, hairlines (used sparingly).
- Status: success/info/warning/danger (badges). Demo labels use neutral `text-muted`.

## Typography
- Display: **Fraunces** (`--font-display`) — hero/section/cluster names.
- Body/UI: **Inter** (`--font-sans`).
- Mono: **JetBrains Mono** (`--font-mono`) — `.eyebrow` (uppercase, tracked), technical labels.
- Scale: hero `clamp(2.75rem,6vw,4.5rem)`; section ~`clamp(2rem,4vw,3rem)`; body ~`0.95–1.05rem`.

## Utilities (globals.css)
`.eyebrow`, `.card-luxe`, `.lift`, `.link-line`, `.grain`, `.text-brass-gradient`, `.tabular-nums`, reveal classes (`.reveal-ready`/`.reveal-in`, gated by `@media (scripting)` + reduced-motion).

## Radius / elevation
`--radius-sm…2xl`; `--shadow-soft` (cards), `--shadow-lift` (hover/hero), `--shadow-inset`.

## Components (usage)
- **Button** (`ui/button`): variants primary/secondary/outline/ghost/danger; sizes sm/md/lg.
- **Gallery** (`ui/gallery`): `<Gallery images={[{id,url,alt}]} />` — main image + thumbs + keyboard lightbox.
- **FacilityExplorer** (`facilities/facility-explorer`): category chips + image grid.
- **MasterPlanMap** (`master-plan/master-plan-map`): interactive SVG with cluster+facility markers, filters, preview, fallback list.
- **LocationMap** (`location/location-map`): Leaflet OSM map + POI filter + accessible list fallback.
- **MobileNav** (`site/mobile-nav`): Radix Dialog sheet.
- **LeadForm** (`site/lead-form`): real lead capture (server action + Zod + rate-limit + consent).

## Composition principle
Consistent tokens, **varied composition per page** (cinematic home, gallery clusters, editorial detail, immersive masterplan, magazine insights). Do not repeat one layout everywhere.

## Accessibility
Focus-visible brass ring; touch targets ≥ ~24px (nav/markers ≥ 40px); markers non-hover-only; reduced-motion honored; contrast AA dual-theme (axe sweep green).
