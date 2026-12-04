# Performance Report

## Applied optimizations
- **next/image** on homepage (hero `priority` + `sizes="100vw"`, featured-cluster & facility cards `fill`+`sizes`) and cluster detail (hero `priority`, type cards). Remote Unsplash URLs allowed via `images.remotePatterns`; Netlify Image CDN produces AVIF/WebP + responsive srcset.
- **preconnect** to `images.unsplash.com` in `<head>`.
- Fonts via `next/font` (self-hosted, `display:swap`).
- Motion libs (gsap/lenis) remain **lazy, landing-only** — verified by `check-perf-guard.mjs` (no heavy chunk in initial JS for `/`, `/clusters`, `/book`, `/login`, `/app/agent`).
- Route-level code splitting (App Router); Leaflet map is a client island, lazy-initialised.

## Measured / verified
- `pnpm build` succeeds; Turbopack production build; no build warnings of size failures.
- `node scripts/check-perf-guard.mjs` → **perf guard OK** (no heavy initial JS).
- Images confirmed served via `/_next/image` (E2E seo spec asserts `img[src*="/_next/image"]` > 0).

## NOT measured in this environment (honest disclosure)
- **Lighthouse / Core Web Vitals (LCP/INP/CLS) were not run** here (no headless-Lighthouse run performed). Targets: LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms — to be measured post-deploy on the live/preview URL.

## Recommended next step
Run Lighthouse (mobile + desktop) on the preview deploy for `/`, `/clusters`, `/clusters/[slug]`, `/master-plan`, `/location`; iterate hero image sizing / third-party if any budget is missed. Convert remaining sized raw `<img>` (facility/type/insight cards) to `next/image` if LCP/bandwidth warrants.
