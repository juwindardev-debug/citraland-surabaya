# Deployment Guide — Upgrade

## Prerequisites
- Neon (US-East/Ohio) database; Netlify site importing the GitHub repo; Node 22 / pnpm 9.
- Env (Netlify "Live app" scope): `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL` (exact site URL), `BUSINESS_TZ=Asia/Jakarta`.
- Optional: `NEXT_PUBLIC_SITE_URL` (absolute HTTP(S) URL for SEO). Metadata, sitemap, and robots use the first valid origin from `NEXT_PUBLIC_SITE_URL`, `AUTH_URL`, or the production Netlify site. `NEXT_PUBLIC_ALLOW_INDEX=true` enables indexing (default: noindex for portfolio).

## Deploy procedure (preview-first — DO NOT overwrite production without approval)
1. Push the feature branch (already done: `feat/upgrade-u0`).
2. In Netlify, create a **Deploy Preview** from `feat/upgrade-u0` (or open a PR) — this does NOT touch production.
3. Run DB migrations against Neon **before** promoting:
   `powershell -NoProfile -File scripts/seed-remote.ps1 -DatabaseUrl "<NEON_URL>"`
   (applies `drizzle-kit migrate` incl. additive 0001/0002, then seeds demo data).
4. Verify the preview URL: `scripts/smoke-live.ps1 -BaseUrl <preview>` and `BASE_URL=<preview> node scripts/live-booking.mjs`; run Lighthouse.
5. On approval, merge `feat/upgrade-u0` → `main` (production) and re-run smoke + live-booking on the live URL.

## Notes
- `next/image` uses Netlify Image CDN for remote Unsplash (remotePatterns configured). Maps use public OSM tiles (no key).
- Migrations are additive & reversible (drop added columns to roll back).
- Keep `SECRETS_SCAN_OMIT_KEYS="AUTH_URL,BUSINESS_TZ"` in `netlify.toml` (false-positive avoidance).
- `.npmrc` `public-hoist-pattern[]=*` required for pnpm on Netlify (already present).

## Rollback
- Revert `main` to `b3d1c20`/`f5034bf` (previous live). DB additive columns are harmless if left; or drop them.
