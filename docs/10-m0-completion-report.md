# 10 — M0 Completion Report (Fondasi)

> Factual report for Milestone **M0** only. M1–M9 are **NOT** implemented in this execution
> (per authorization). Status labels: **Selesai** · **Sebagian** · **Belum** · **Terhambat**.

## 1. What changed & why
- Completed **Tahap A (audit)** and **Tahap B (doc refinement)** to resolve architectural gaps
  (Next 16, Rupiah BIGINT, booking integrity, guest access, favorites, lead history/attribution,
  privacy) before writing code — see `09-audit-report.md` + `docs/adr/0001–0005`.
- Implemented **M0** foundation (repo, app skeleton, design tokens, DB schema+migration+seed,
  quality gates, CI) and **verified by running commands**.

## 2. Files created (highlights)
- Config: `package.json`, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc.json`, `.npmrc`,
  `.gitignore`, `.env.example`, `next.config.ts`, `postcss.config.mjs`, `netlify.toml`,
  `drizzle.config.ts`, `vitest.config.ts`, `playwright.config.ts`.
- App: `src/app/{layout.tsx,page.tsx,globals.css,loading.tsx,error.tsx,not-found.tsx}`,
  `src/components/theme-provider.tsx`.
- Lib: `src/lib/env.ts`, `src/lib/utils.ts`, `src/lib/domain/money.ts`,
  `src/lib/auth/password.ts`, `src/lib/db/{schema.ts,index.ts}`.
- DB: `drizzle/0000_*.sql` (initial migration), `drizzle/meta/*`.
- Scripts: `scripts/{seed.ts,reset.ts,check-env.ts,check-perf-budget.mjs}`.
- Replica: `replica/tools/{contrast.py,parity.py,imgdiff.py}`, `replica/design/{oklch_to_hex.py,
  tokens.json,tokens-dark.json}`, `replica/recon/features.csv`, `replica/run-gates.ps1`.
- Tests: `tests/setup.ts`, `tests/unit/{money.test.ts,env.test.ts}`, `tests/e2e/smoke.spec.ts`.
- CI: `.github/workflows/ci.yml`.
- Docs: `docs/{09-audit-report.md,10-m0-completion-report.md}`, `docs/adr/0001–0005`,
  revised `00/01/02/03/04/05/06/07` + new `08-privacy-and-data.md`, updated `README.md`.

## 3. Files modified
- `docs/00-product-brief.md`, `01-prd.md`, `02-architecture.md`, `03-database-design.md`,
  `04-design-system.md`, `05-deployment-free-tier.md`, `06-roadmap-qa.md`, `07-design-references.md`,
  `README.md` (aligned to prompt §5; kept filenames).

## 4. Dependencies installed (pinned, verified)
Runtime: next@16.4.6, react/react-dom@19.3.1, tailwindcss@4.3.5, @tailwindcss/postcss@4.3.5,
drizzle-orm@0.45.4, postgres@3.4.x, next-auth@5.0.0-beta.32, next-intl@4, next-themes@0.4.6,
zod@4, recharts@3, react-day-picker@9, @tanstack/react-query@5, @tanstack/react-table@8,
react-hook-form@7 + @hookform/resolvers@7, embla, cmdk, vaul, motion, gsap, lenis, lucide-react,
sonner, date-fns, hash-wasm, class-variance-authority, clsx, tailwind-merge, Radix (accordion/
dialog/tabs/tooltip).
Dev: typescript@5.9, eslint@9, eslint-config-next@16.4.6, prettier(+tailwind plugin), vitest@2,
@testing-library/*, @playwright/test, @axe-core/playwright, drizzle-kit@0.31, tsx, dotenv,
@netlify/plugin-nextjs@5.16.10.
- Removed unnecessary `@neondatabase/serverless` (we use the `postgres` driver).
- `pnpm.overrides: postcss >=8.5.34`.

## 5. Database tables implemented — **18**
`users, agents, clusters, house_types, house_type_images, facilities, cluster_facilities, leads,
lead_status_history, visit_slots, visits, favorites, articles, testimonials, faqs, audit_logs,
consents, idempotency_keys`.
Key constraints: `visits_one_active_per_lead` (partial unique), `visit_slots_capacity_ck`
(0 ≤ booked ≤ capacity), `favorites_exactly_one_target` (XOR) + two partial unique indexes,
`clusters_price_nonneg`, `house_types_vals_nonneg`, `testimonials_rating_ck`. Money = BIGINT Rupiah.

## 6. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` (Vitest) | ✅ **10/10** (money 7, env 3) |
| `pnpm test:e2e` (Playwright + axe) | ✅ **2/2** (a11y 0 serious/critical; security headers) |
| `pnpm gates` (contrast light+dark) | ✅ 16 pairs each, **0 failing AA**; parity **0.0/100** (expected — features land M1+) |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `pnpm db:migrate` | ✅ applied; **18 tables** |
| `pnpm db:seed` | ✅ 4 users, 6 clusters, 10 house types, 16 facilities, 10 slots, 5 leads, 1 visit |
| Schema consistency (`db:generate`) | ✅ "No schema changes" |
| Constraint checks (manual SQL) | ✅ duplicate active visit, over-capacity, and both-target favorite all **rejected** |
| `pnpm env:check` | ✅ valid |

## 7. Build result
`next build` (Next **16.4.6**, **Turbopack**): ✅ compiled successfully; routes `/` and `/_not-found`
static. Next auto-adjusted `tsconfig` (`jsx: react-jsx`, added `.next/dev/types`).

## 8. Limitations still present
- **M1–M9 not implemented** (authorization scope). Public site is only the M0 foundation page; no
  landing, catalogue, booking, CRM, analytics yet.
- **Auth not wired** (only the Argon2id password helper exists; no Auth.js routes/session yet — M1).
- **imgdiff** baseline not created (requires a finished landing — M6); tools copied & documented.
- **perf-budget** script: Next 16 Turbopack build output did not emit the per-route size table here,
  so the script reports "not evaluated at M0" honestly rather than fabricating numbers.
- DB is **local docker** (`citraland`); no Neon/prod yet (M9).

## 9. Blockers
- None critical. External services (Neon, Netlify) not required for M0; not provisioned.

## 10. Recommendations for next milestone (M1 — Auth & Roles)
- Wire Auth.js v5 (credentials + Argon2id) behind `src/lib/auth/*` (config/index/session/permissions),
  add `/api/auth/[...nextauth]`, `next-auth.d.ts`, middleware (edge-safe, no DB import).
- Implement `requireUser/requireRole/requireAgent`, customer/agent/admin layouts, login/register.
- Add auth unit tests (hash/verify, role guards) + E2E (login, RBAC redirects).
- Keep server-side RBAC everywhere; never trust client role.
