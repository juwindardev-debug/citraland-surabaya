# 16 — M6 Completion Report (Premium Landing)

> Factual report for Milestone **M6** only. M7–M9 remain **not implemented**.

## 1. What changed & why
Rebuilt the home page as a **cinematic premium landing**: full-bleed Ken-Burns hero with controlled
parallax, animated trust stats (count-up), value pillars, featured clusters, facilities strip,
location/insights teasers, testimonials, FAQ teaser, and a closing CTA — while enforcing the
performance guardrail (GSAP/Lenis lazy, landing-only; app pages unaffected).

## 2. Files created
- `src/lib/motion-policy.ts` (reduced-motion policy; pure, tested).
- `src/components/landing/{reveal.tsx, scroll-fx.tsx, count-up.tsx, marquee.tsx}`.
- Tests: `tests/unit/motion-policy.test.ts`, `tests/e2e/landing.spec.ts`.

## 3. Files modified
- `src/app/(marketing)/page.tsx` — full cinematic landing (hero, stats, pillars, clusters, facilities, location/insights, testimonials, FAQ, CTA).
- `src/app/globals.css` — Ken-Burns + marquee keyframes (reduced-motion neutralised by the global rule).
- `replica/recon/features.csv`.

## 4. Performance guardrail (verified against built output)
- **GSAP + ScrollTrigger + Lenis** are imported **inside `ScrollFX`'s effect** via dynamic `import()`,
  so they are not in the initial bundle. Verified by scanning the built HTML: **no heavy chunk
  (ScrollTrigger/Lenis) appears in the initial `<script>` set of `/`, `/clusters`, `/book`, `/login`.**
- Initial JS on the landing is **11 scripts**; heavy chunks load after mount only.
- `Reveal` was re-implemented with **IntersectionObserver + CSS** (no animation library on the
  landing's critical path) so it doesn't force a merged vendor chunk into initial load — this fixed a
  regression where `motion`+`gsap`+`lenis` were bundled into one 136 kB async chunk referenced in the
  landing HTML. Now the landing is lean and GSAP/Lenis are truly deferred.
- Hero uses `<img>` + CSS Ken-Burns + `data-parallax` (transform-only, GPU); reduced-motion neutralises.
- No 3D added (kept within budget; optional R3F intentionally omitted to protect the JS budget).

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ **63/63** (adds motion-policy 2) |
| `pnpm test:e2e` | ✅ **25/25** (auth 5, catalog 4, content 5, booking 2, crm 4, landing 3, smoke 2) |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **78.3/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ routes incl. cinematic `/` |

## 6. Bug found & fixed
- Lint: `react-hooks/set-state-in-effect` on synchronous reduced-motion `setState` → moved into rAF.
- Perf regression: motion+gsap+lenis merged into a 136 kB async chunk referenced in landing HTML →
  removed `motion` from landing (Reveal now IO+CSS); re-verified no heavy chunk in initial JS.

## 7. Limitations still present
- **M7–M9 not implemented**: i18n (ID/EN) + dark theme polish, full hardening/perf budget E2E, deploy.
- No 3D hero (intentionally, for budget); a future ADR could add a lazy R3F scene with static fallback.
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M7 (i18n + Theme)
- next-intl (cookie-based ID/EN) across public + app surfaces; next-themes light default + "evening"
  dark theme (tokens already AA-gated). Language + theme switchers; ensure `<html lang>` and contrast.
