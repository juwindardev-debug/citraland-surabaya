# 02 — Architecture & Stack (revised for M0)

## 1. Approach
Reuse the proven, pre-audited JDS stack (as #1–#3) but **upgraded and verified** for this build:
server components for reads, server actions for writes, Zod everywhere, DB-level integrity,
auth + RBAC isolated behind our own helpers. Add only libraries this concept genuinely needs.
See `docs/adr/` for recorded decisions.

## 2. Accepted stack (verified — see 09-audit-report.md §C)
| Concern | Choice |
|---|---|
| Framework | **Next.js 16.4.6** (App Router, RSC, server actions, **Turbopack** default) |
| UI | **React 19.3.1** |
| Language | TypeScript **strict** |
| Styling | **Tailwind v4** (4.3.5, `@tailwindcss/postcss`) + OKLCH tokens |
| DB | **Neon Postgres** (US-East) via **Drizzle 0.45.4 / drizzle-kit 0.31.11**, driver `postgres` (`prepare:false`) |
| Money | **BIGINT integer Rupiah** (`price_from_idr`) — no floats |
| Auth | **Auth.js v5 (`next-auth@5.0.0-beta.32`, pinned)** + **Argon2id** (`hash-wasm`); our own hashing + `requireUser/requireRole` helpers wrap it (ADR-0002) |
| Validation | **Zod 4** |
| UI kit | Radix primitives + **CVA** + clsx + tailwind-merge |
| i18n / theme | **next-intl 4** (cookie-based ID/EN) · **next-themes** (default light) |
| Charts | **recharts 3** |
| Dates / forms | date-fns · **react-hook-form** + **@hookform/resolvers** |
| Booking UI | **react-day-picker 10** + **@tanstack/react-query 5** |
| Data tables | **@tanstack/react-table** |
| Carousel / menu / sheet | embla · **cmdk** · **vaul** |
| Motion | **motion** (`motion/react`) · **GSAP + ScrollTrigger** · **Lenis** — **landing only, lazy** |
| 3D (optional) | **@react-three/fiber + drei + three** — lazy, ssr:false, only if perf budget allows |
| Test | **Vitest 5** (+ Testing Library) · **Playwright** + **@axe-core/playwright** |
| Deploy | **Netlify** (`@netlify/plugin-nextjs` 5.16.10, OpenNext) |

## 3. Next.js 16 notes (verified from official docs/support policy)
- Node **≥ 20.9** required → we run 22.23.3. ✓
- **`next lint` was removed** → lint via ESLint **flat config** (`eslint .`) directly.
- **Turbopack** is the default bundler; build validates on Netlify adapter (auto-verifies latest stable).
- **pnpm on Netlify requires public hoisting** → `.npmrc` with `public-hoist-pattern[]=*` (documented in 05).
- `next.config` uses `next-intl` plugin; keep security headers via `headers()` (middleware stays
  edge-safe — no DB import — per #3 lesson).
- React 19: `useActionState`, server actions, `cache()` supported.

## 4. Auth strategy (ADR-0002)
- **Keep Auth.js v5 beta**, pinned to `5.0.0-beta.32` (peer-supports Next 16). Isolated behind
  `src/lib/auth/*` so it can be swapped. **Argon2id runs server-only** (`hash-wasm`). JWT sessions.
- **Our own** `signIn`-credential logic, `requireUser/requireRole/requireAgent`, and DB-backed
  role checks (fresh role read where staleness matters — lesson from #3).
- Password hashes/secrets never leave the server; session cookie httpOnly+secure+sameSite.

## 5. Domain model — see **03-database-design.md** (18 tables, full constraints).
Summary: identity (users, agents), property (clusters, house_types, house_type_images, facilities,
cluster_facilities), funnel (leads, lead_status_history, visit_slots, visits, favorites), content
(articles, testimonials, faqs), security (audit_logs, consents, idempotency_keys).

## 6. Key flows (atomic — ADR-0003)
- **Lead form → create lead** (optionally linked to `customer_user_id`; guest allowed).
- **Book a visit** (one transaction): reserve slot via conditional UPDATE (capacity guard) →
  insert visit (partial unique active-per-lead) → write lead status history. On any failure the
  whole tx rolls back (no orphan lead/visit, no over-book).
- **Idempotency**: booking requires an idempotency **key**; same key+payload replays the stored
  result; same key+different payload → 409. (table `idempotency_keys`.)
- **Cancel / Reschedule**: transactional, capacity released exactly once, never negative, never >
  capacity.
- **Agent scoping**: all agent queries `WHERE assigned_agent_id = :id`; enforcement in SQL.

## 7. Route map (planned)
```
/                       landing (cinematic; lazy GSAP/Lenis/optional 3D)
/master-plan            interactive SVG site map
/clusters               catalogue (filter/search/sort)   /clusters/[slug]  detail
/types/[slug]           house type detail (+compare)
/facilities             facilities directory (+ /facilities/[category])
/location               location & connectivity (static map + optional embed)
/insights               news+promo    /insights/[slug] detail
/about /contact /faq
/book                   book a site visit (multi-step: interest → date/time → details → done)
/account                my visits, favorites
/login /register
/app/agent              agent pipeline    /app/agent/leads/[id]  lead detail
/app/agent/schedule     visit calendar
/app/admin              funnel analytics
/app/admin/{clusters|types|facilities|articles|agents|slots}   CRUD
```

## 8. Directory conventions (M0 establishes)
```
src/
  app/            (routes, route groups: (marketing) (app) (auth))
  components/      ui/ + feature components (server vs client separated)
  lib/
    db/            schema.ts, index.ts, migrations-aware
    auth/          config, index, password, session, permissions
    validators/    zod schemas
    services/      business logic (no UI) — cluster, lead, booking, admin
    domain/        pure functions (money, slots, lead-status) — unit-tested
  i18n/            request.ts + messages/{id,en}.json
  types/           next-auth.d.ts etc.
scripts/           seed.ts, reset.ts, seed-remote.ps1
replica/           tools/{contrast,parity,imgdiff}.py + design/tokens*.json + recon/features.csv
docs/              this documentation + adr/
```

## 9. Quality gates (replica-skill + standard)
- **contrast.py** — AA on **both** theme token files (hard gate).
- **parity.py** — PRD feature matrix (must/should/could; accurate status, not all "done").
- **imgdiff.py** — landing layout regression **after** landing exists (baseline created then, not faked now).
- typecheck · ESLint · Vitest · Playwright+axe · `audit --prod` · perf-budget (shared JS < 180 kB).

## 10. Engineering guardrails
- No DB queries in presentational components; business logic in `services/`; pure math in `domain/`.
- Validate all input server-side (Zod). Never trust client role. Server-side RBAC everywhere.
- Transactions for multi-record writes; DB constraints are the last line of defense.
- No fake dashboard metrics presented as real; demo data labelled. No unverified "official" claims.
- Motion respects `prefers-reduced-motion`; performance budget enforced.
