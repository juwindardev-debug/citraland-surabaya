# 18 — M8 Completion Report (Hardening & QA)

> Factual report for Milestone **M8** only. M9 remains **not implemented**.

## 1. What changed & why
Ran a full hardening & QA pass and fixed issues found by the gates.

## 2. Files created
- `tests/e2e/a11y.spec.ts` (axe sweep across public + detail + agent/admin dashboards).
- `tests/e2e/security.spec.ts` (headers + CSP directives on multiple routes; RBAC gates).
- `scripts/check-perf-guard.mjs` (fails if GSAP/Lenis chunks appear in initial JS of key pages).
- `src/components/landing/scroll-fx-mount.tsx` (dynamic mount of ScrollFX).
- `docs/09-qa-security.md`.

## 3. Files modified
- `src/app/(marketing)/page.tsx` (use `ScrollFXMount`), `src/app/(marketing)/compare/page.tsx`
  + account visits/favorites (inline link underline for a11y), `replica/...` (none).

## 4. Issues found & fixed (real)
- **Perf:** landing initial HTML referenced a 14 kB chunk containing GSAP `ScrollTrigger` markers
  (ScrollFX imported statically). Fixed by mounting `ScrollFX` via `next/dynamic({ssr:false})`
  (`ScrollFXMount`) → verified **no heavy chunk in initial JS** on `/`,`/clusters`,`/book`,`/login`,`/app/agent`.
- **a11y:** axe `link-in-text-block` (serious) on `/compare` (and account empty states) — links inside
  text relied on color only. Fixed with underline (`underline hover:no-underline`).

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ 63/63 |
| `pnpm exec tsx scripts/verify-m4.ts` | ✅ 13/13 (booking integrity, concurrency) |
| `pnpm test:e2e` | ✅ **35/35** (adds a11y sweep + security) |
| `node scripts/check-perf-guard.mjs` | ✅ perf guard OK |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity 82.9/100 |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ |

## 6. Limitations still present
- **M9 not implemented** (deploy to Neon/Netlify, live smoke, screenshots, case study).
- Perf guard is structural (initial-script scan); field LCP measured at deploy.
- Agent/admin dashboards still Indonesian; local docker DB only.

## 7. Blockers
- None.

## 8. Recommendation — M9 (Deploy & Showcase)
- Neon (US-East) + Netlify; env in "Live app" scope; seed remote; set site Public; run live smoke
  (booking + RBAC), measure LCP/TTFB, capture screenshots, write case study.
