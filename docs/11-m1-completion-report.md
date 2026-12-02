# 11 — M1 Completion Report (Auth & Roles)

> Factual report for Milestone **M1** only. M2–M9 remain **not implemented** (authorization scope).

## 1. What changed & why
Implemented authentication + role-based access control on top of the M0 foundation, reusing the
verified Auth.js v5 (pinned `5.0.0-beta.32`) + Argon2id approach (ADR-0002), adapted to CitraLand's
roles (customer / agent / admin) and its separate `agents` table.

## 2. Files created
- `src/lib/auth/permissions.ts` — roles, permission matrix, `can`, `homeForRole`.
- `src/lib/auth/config.ts` — edge-safe Auth.js config.
- `src/lib/auth/index.ts` — full instance (Credentials + Argon2id, DB lookup).
- `src/lib/auth/session.ts` — `getSession`, `requireUser`, `requireRole`, `requirePermission`, `requireAgent` (DB-backed).
- `src/lib/rate-limit.ts` — best-effort sliding window (login/register).
- `src/lib/services/audit.ts` — audit writer.
- `src/lib/validators/auth.ts` — zod login/register/password.
- `src/lib/actions/auth.ts` — login/register/logout server actions (rate-limited, audit on register).
- `src/types/next-auth.d.ts` — session/JWT augmentation.
- `src/app/api/auth/[...nextauth]/route.ts` — handlers.
- `src/middleware.ts` — CSP nonce + route protection + role gates (edge-safe).
- `src/components/ui/{button,input,field,submit-button,form-message,card,page-header}.tsx`,
  `src/components/auth/auth-card.tsx`, `src/components/app/app-shell.tsx`.
- `src/app/(auth)/{layout.tsx,login/*,register/*}` ; `src/app/(app)/layout.tsx` +
  `(app)/account/*`, `(app)/app/agent/*`, `(app)/app/admin/page.tsx`.
- Tests: `tests/unit/{permissions.test.ts,rate-limit.test.ts,password.test.ts}`,
  `tests/e2e/auth.spec.ts`.

## 3. Files modified
- `src/app/page.tsx` (login/register entry + demo hint), `replica/recon/features.csv` (auth status).

## 4. Behavior implemented
- Credentials login with Argon2id verification (server-only); inactive users rejected.
- Role-aware post-login redirect: admin→`/app/admin`, agent→`/app/agent`, customer→`/account`.
- Middleware: protects `/account` and `/app/**`; redirects logged-in users away from auth pages;
  role gates for `/app/admin` (admin) and `/app/agent` (agent|admin). Edge-safe (no DB import).
- Server components re-check via `requireUser/requireRole/requireAgent` (defense-in-depth).
- `requireAgent` reads the `agents` row from DB (reflects changes without token refresh).
- Register creates a `customer` (never agent/admin), audits, then signs in.
- Best-effort rate limit on login (8/10min) & register (5/10min) per email.
- Logout clears session.

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` (Vitest) | ✅ **25/25** (money 7, env 3, permissions 7, rate-limit 4, password 4) |
| `pnpm test:e2e` (Playwright) | ✅ **7/7** — anon redirected; admin→/app/admin; agent→/app/agent & blocked from admin; customer→/account & blocked from agent; wrong password stays on /login with error; + M0 smoke(2) |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **3.5/100** (auth done) |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ 11 routes (+ `/api/auth/[...nextauth]`), middleware/proxy compiled |

## 6. Security notes
- Argon2id server-only; password hashes/secrets never sent to client; JWT session cookie.
- RBAC enforced server-side in middleware **and** layouts/services; client role never trusted.
- No DB queries in the edge middleware (lesson from prior projects).

## 7. Limitations still present
- **M2–M9 not implemented**: no public landing/catalogue/facilities/booking/CRM/analytics yet.
- Agent/admin dashboards are placeholders (M5); customer visits/favorites are placeholders (M2/M4).
- Audit logging wired for register; broader action coverage lands with M4/M5.
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M2 (Catalogue)
- Admin CRUD for clusters + house types + images (+ facilities link); public catalogue with
  filter/search/sort; cluster & type detail; interactive master-plan map; compare; favorites wiring.
- Add unit tests (filter/sort helpers, Rupiah specs) + E2E (catalog → cluster → type).
