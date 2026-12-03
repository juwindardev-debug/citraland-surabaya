# 17 — M7 Completion Report (i18n & Theme)

> Factual report for Milestone **M7** only. M8–M9 remain **not implemented**.

## 1. What changed & why
Added **bilingual ID/EN** (next-intl, cookie-based) and **theme switching** (next-themes; light default
+ "evening" dark), applied across the public storefront and app chrome.

## 2. Files created
- `src/i18n/request.ts` (locale from `locale` cookie, default `id`), `src/i18n/messages/{id,en}.json`.
- `src/components/theme-toggle.tsx` (useSyncExternalStore mount detection; no setState-in-effect),
  `src/components/locale-switcher.tsx` (cookie + refresh).
- Tests: `tests/e2e/i18n.spec.ts`.

## 3. Files modified
- `next.config.ts` (wrapped with next-intl plugin), `src/app/layout.tsx` (NextIntlClientProvider,
  `<html lang>` from locale).
- Translated surfaces: `components/site/site-header.tsx` (nav/footer), `components/app/app-shell.tsx`
  (logout/view-site via `account` ns), `app/(marketing)/page.tsx` (home), `clusters/page.tsx` +
  `cluster-filters.tsx`, `clusters/[slug]/page.tsx`, `types/[slug]/page.tsx`, `book/page.tsx` +
  `booking-flow.tsx`, `(auth)/login|register` pages+forms, `(app)/account/page.tsx`,
  `(app)/account/visits/page.tsx` (+ cancel button label).
- `replica/features.csv`.

## 4. Behavior implemented
- Language switcher (ID/EN) sets a 1-year cookie and refreshes; `<html lang>` follows locale; default ID.
- Theme toggle switches `light` ⇄ `dark` (class on `<html>`); both themes AA-gated (contrast gate).
- Public + core app chrome localized (nav, footer, home, clusters list/detail, type detail, booking,
  auth, account/visits). Internal agent/admin dashboards remain Indonesian (ops surfaces).

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ 63/63 |
| `pnpm test:e2e` | ✅ **28/28** (auth 5, catalog 4, content 5, booking 2, crm 4, **i18n 3**, landing 3, smoke 2) |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **82.9/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ |

**i18n E2E:** default `/` → `lang="id"` + Indonesian copy; with `locale=en` cookie → `lang="en"` +
English copy; theme toggle adds `.dark` to `<html>`.

## 6. Notes / decisions
- Cookie-based i18n (no `[locale]` URL segment) keeps routes stable; switcher sets cookie + refresh.
- Lint: `react-compiler` rule flagged `document.cookie` assignment and setState-in-effect; fixed via a
  targeted `react-hooks/immutability` disable on the cookie write and `useSyncExternalStore` for mount.
- Internal agent/admin dashboards stay ID (documented); public + customer flows are bilingual.

## 7. Limitations still present
- **M8–M9 not implemented**: full hardening (CSP already present), Playwright/axe full sweep, perf-budget
  enforcement, deployment to Neon/Netlify.
- Agent/admin dashboards not yet translated (ops surfaces).
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M8 (Hardening & QA)
- Security headers/CSP review, rate-limit coverage, axe sweep across key pages, Playwright E2E of full
  booking + CRM flows, perf budget check, dependency audit. Then M9 deploy.
