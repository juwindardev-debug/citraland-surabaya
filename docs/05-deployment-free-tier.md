# 05 — Deployment (free tier)

Same proven playbook as #1–#3 (0-cost).

## Stack
- **Netlify** (Next.js runtime plugin — OpenNext `@netlify/plugin-nextjs` 5.16.10) — SSR + Route
  Handlers + server actions. Verified to support Next.js up to the latest stable (Next 16).
- **Neon Postgres — US East (Ohio)** (colocate with Netlify functions; low latency).
- Env vars in Netlify **"Live app"** scope (not "Your computer").
- `SECRETS_SCAN_OMIT_KEYS="AUTH_URL"` (only real secrets = `DATABASE_URL`, `AUTH_SECRET`).
- Site set **Public**.

## pnpm on Netlify (required)
The Netlify Next adapter requires public hoisting for pnpm. Commit an `.npmrc`:
```
public-hoist-pattern[]=*
```
(Alternatively set `PNPM_FLAGS=--shamefully-hoist`.) Node 22.

## Next.js 16 notes
- Node **≥ 20.9**; **Turbopack** is default; **`next lint` removed** → CI runs `eslint .`.
- Build command `pnpm build`; publish `.next` (adapter auto-detected).

## Seed strategy
- Seed **locally** (fast) → `pg_dump`/`pg_restore` to Neon, OR direct seed via
  `scripts/seed-remote.ps1` (dataset is small for a demo). Demo data must exist so reviewers
  see clusters, types, facilities, and a working booking calendar.

## Performance (premium)
- Hero imagery: optimized (next/image or pre-sized), lazy where below the fold, LCP image
  preloaded; GSAP/Lenis/3D **lazy** (dynamic import, ssr:false) — landing only.
- App shared JS budget < ~180 kB; perf-budget script gates CI.

## Go-live checklist
- [ ] build hijau (lint/typecheck/test/build) + gates (contrast dark+light, parity)
- [ ] migrations + seed to Neon US
- [ ] env "Live app"; deploy sukses; site Public
- [ ] smoke: landing, clusters, type, book-a-visit (creates lead + visit), agent dashboard, admin
- [ ] measure LCP landing + TTFB; verify anti-double-booking live
- [ ] screenshots + case study + demo accounts

Cost: **Rp0** within free tiers.
