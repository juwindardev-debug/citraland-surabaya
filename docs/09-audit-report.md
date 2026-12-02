# 09 — Audit Report (Tahap A)

> Produced before any code. Scope: the 8 existing docs + workspace + dependency/compatibility
> reality. Goal: surface gaps/contradictions to resolve (via Tahap B) before M0.

## A. Workspace state (inspected)
- `D:\Projects\portofolio-004` contains only `docs/` (8 files) + `README.md`. **No** `package.json`,
  lockfile, source, or `.git`. Clean slate — nothing to overwrite.
- Tooling: **Node v22.23.3**, **pnpm 9.15.9**, npm 10.9.9. Docker Postgres `klinika-pg` (port 5433)
  available with DBs `klinika`, `kasira`, `lumora` → we'll create `citraland`.
- replica-skill tools present at `…\Temp\kryptoncode\replica-skill` (contrast.py, parity.py,
  imgdiff.py) and mirrored in `portofolio-003\replica\tools`.

## B. Documentation gaps & contradictions found

| # | Issue | Where | Resolution (Tahap B) |
|---|---|---|---|
| 1 | Framework pinned to **Next 15.5.x**; prompt requires evaluating **Next 16.x** | 02-arch | Verify + adopt **Next 16.4.6** (stable); ADR-0001 |
| 2 | Auth = Auth.js v5 (beta) — needs production-suitability review | 02-arch | Keep v5 beta (pinned, peer-supports Next 16) behind our own session helpers; ADR-0002 |
| 3 | Booking integrity under-specified: `UNIQUE(lead_id,slot_id)` conflicts with legitimate re-booking after cancel; no idempotency; no "one active visit per lead" | 02,03 | Replace with **partial unique index `visits_one_active_per_lead`**; add **idempotency**; keep conditional-UPDATE capacity guard; ADR-0003 |
| 4 | No guest-vs-account linkage; guest access not secured | 03 | Add `leads.customer_user_id` (nullable) + hashed **guest access token** (entropy, expiry) |
| 5 | `favorites` uniqueness via `UNIQUE(user_id, cluster_id, house_type_id)` with nullable cols is **unsound** | 03 | CHECK (exactly one target) + **two partial unique indexes**; ADR-0005 |
| 6 | No **lead status history** / marketing attribution | 03,01 | Add `lead_status_history` + attribution columns on `leads` |
| 7 | Money = **integer cents**; prompt requires **Rupiah BIGINT** (`price_from_idr`) | 02,03,04 | Switch to **BIGINT integer Rupiah**; no floats; Intl id-ID formatting; ADR-0004 |
| 8 | No privacy/data-protection documentation | — | Add `08-privacy-and-data.md` |
| 9 | Timezone not fixed | 03 | `timestamptz`, business TZ **Asia/Jakarta** |
| 10 | Netlify + pnpm needs public hoisting; not documented | 05 | Add `.npmrc` `public-hoist-pattern[]=*`; note in deploy doc |
| 11 | Currency/statistics must not be presented as official (unverified) | 00,01 | Add "ilustrasi/demo" disclaimer requirement (already partly in prompt §2) |
| 12 | Table count ~16 → target ~18–20 with new tables | 02,03 | Final: **18 tables** (see 03) |

## C. Compatibility verification (done)
- **Next.js 16.4.6** — latest stable; `engines node >=20.9.0` (we have 22.23.3 ✓); peer React `^19.0.0`
  (React 19.3.1 ✓). Netlify adapter docs: supports Next "up to the latest stable" and auto-verifies
  compatibility with latest stable. ✓
- **@netlify/plugin-nextjs 5.16.10** — latest; Node >=18 ✓. **pnpm requires**
  `.npmrc: public-hoist-pattern[]=*` (documented).
- **next-auth 5.0.0-beta.32** — peer `next: ^14 || ^15 || ^16` ✓, `react ^19` ✓.
- **Tailwind 4.3.5 / @tailwindcss/postcss 4.3.5** ✓ with Next 16 (PostCSS plugin path).
- **Drizzle 0.45.4 / drizzle-kit 0.31.11**, **postgres 3.4.x** (Netlify-safe, `prepare:false`) ✓.
- **Note:** Next 16 removed `next lint` (use ESLint flat config directly) and defaults to **Turbopack**;
  build config will account for this.
- All other libs (recharts 3, next-intl 4, react-day-picker 10, @tanstack/react-query 5, embla,
  tanstack-table, RHF, cmdk, vaul, motion, gsap, lenis) latest stable — compatible.

## D. Business rules clarified (for PRD)
- **Capacity** = max bookings accepted in a visit time-window at a meeting point (demo default 1);
  agent assignment is a separate operational concern (not implied by capacity).
- **One active visit per lead** (statuses `scheduled|confirmed`); cancelled/completed history kept.
- **Reschedule** = reserve new slot + release old, in one transaction; never negative / never > capacity.
- **Attribution** captured at lead creation; never overwritten on follow-up.
- **Prices** shown are **illustrative/demo** unless marked verified; never claim official pricing.

## E. Acceptance criteria adjustments
- AC for booking now includes: taken slot rejected with **no partial write**; **retry with same
  idempotency key returns same result**; **second active visit for same lead rejected**; cancel
  releases capacity exactly once; reschedule is atomic.

## F. Risks
- Auth.js v5 beta → pinned + isolated (ADR-0002). Next 16 → newer, but Netlify-verified; keep
  patch-pinned. Turbopack build differences → validate in M0 build.

**Conclusion:** No critical blocker unresolved; contradictions resolvable via Tahap B docs + ADRs.
Proceed to Tahap B.
