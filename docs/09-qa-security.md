# 09 — QA & Security (M8)

Reproducible hardening pass. All results come from commands actually run.

## Automated tests
| Suite | Command | Result |
|---|---|---|
| Unit + integration | `pnpm test` | **63/63** |
| E2E (Playwright) | `pnpm test:e2e` | **35/35** (auth, catalog, content, booking, crm, i18n, landing, a11y sweep, security, smoke) |
| Booking integrity harness | `pnpm exec tsx scripts/verify-m4.ts` | **13/13** (atomic, one-active, idempotency, cancel, reschedule, **12-way concurrency**) |
| Type check | `pnpm typecheck` | 0 errors |
| Lint | `pnpm lint` | 0 problems |
| Prod audit | `pnpm audit --prod` | **0 vulnerabilities** |
| Perf guard | `node scripts/check-perf-guard.mjs` | **OK** — no GSAP/Lenis chunk in initial JS of `/`, `/clusters`, `/book`, `/login`, `/app/agent` |

## Accessibility (WCAG 2.2 AA)
- **Contrast gate (replica):** every text/UI token pair checked for **both** themes
  (`replica/design/tokens.json` light + `tokens-dark.json`). Both: 16 pairs, **0 failing AA**.
- **axe sweep** (`tests/e2e/a11y.spec.ts`): no **serious/critical** violations across public pages
  (`/`, `/clusters`, `/master-plan`, `/facilities`, `/location`, `/insights`, `/faq`, `/book`,
  `/compare`, `/login`, `/register`), cluster & type detail, and agent/admin dashboards.
- **Fixed during M8:** `link-in-text-block` on `/compare` (and account empty states) — inline links now
  underlined (not color-only). Reduced-motion respected across Ken-Burns/reveals/count-up/GSAP.

## Security
- **CSP** (nonce + strict-dynamic) verified with directives `default-src 'self'`, `script-src`,
  `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
- **Headers** on multiple routes: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` locked, HSTS in prod.
- **RBAC**: unauthenticated `/account`,`/app/agent`,`/app/admin` → redirect to `/login`; **agent blocked
  from admin** (role gate) — verified in `tests/e2e/security.spec.ts`.
- **Auth**: Argon2id server-only; JWT session cookie; rate limiting on login/register/lead/booking.
- **Data integrity**: booking atomicity + one-active-visit + idempotency (see ADR-0003, verify-m4).
- **Audit log**: sensitive actions (register, lead status, visit book/cancel/reschedule, assignment,
  admin CRUD) write to `audit_logs`.

## Performance
- Landing initial JS carries **no** GSAP/Lenis; `ScrollFX` is mounted via `next/dynamic({ssr:false})`
  so the animation library loads after mount (verified by `check-perf-guard.mjs`).
- Ken-Burns/parallax are transform-only; images lazy below the fold; charts (recharts) lazy.

## Known limitations (documented)
- Perf guard checks initial `<script>` sets (structural); field LCP measured at deploy (M9).
- Agent/admin dashboards remain Indonesian (ops surfaces); public + customer flows are bilingual.
- Rate limiting is per-instance (serverless) best-effort.
