# 15 — M5 Completion Report (CRM & Analytics)

> Factual report for Milestone **M5** only. M6–M9 remain **not implemented**.

## 1. What changed & why
Built the internal operations layer: **agent CRM** (scoped pipeline, lead detail + history/notes,
visit schedule day-view with confirm/complete/cancel) and **admin funnel analytics** (by source/status,
conversions, avg response, stale, agent performance) with lazy **recharts**; plus admin lead
monitor + assignment.

## 2. Files created
- Domain: `src/lib/domain/analytics.ts` (counts, safeRate, funnel, avgResponseMs, agentPerformance,
  staleLeads — pure, tested).
- Service: `src/lib/services/crm.ts` (agent-scoped `listAgentLeads`, `getLeadDetail` with history+visits,
  `updateLeadStatus` tx+history, `addLeadNote`, `updateVisitStatus` tx (capacity release on cancel),
  `listAgentVisitsForDay`, admin `listAllLeads`, `listAgents`, `assignLead`, `getAdminAnalytics`).
- Actions: `src/lib/actions/crm.ts` (updateLeadStatus, addLeadNote, updateVisitStatus, assignLead) — RBAC + audit.
- UI: `components/admin/analytics-charts.tsx` + `analytics-charts-lazy.tsx` (recharts, dynamic ssr:false);
  `app/(app)/app/agent/{page, leads/[id]/{page,lead-status-actions,lead-note-form,visit-actions}, schedule/{page,date-nav}}`;
  `app/(app)/app/admin/{page (analytics), leads/{page,assign-select}}`.
- Tests: `tests/unit/analytics.test.ts`, `tests/e2e/crm.spec.ts`.

## 3. Files modified
- `src/app/(app)/layout.tsx` (admin nav: +Prospek), `replica/recon/features.csv`.

## 4. Behavior implemented
- **Agent** `/app/agent`: status-count cards + assigned leads table (code/name/cluster/source/status/visit).
  `/app/agent/leads/[id]`: contact + UTM, status transitions (guarded by `canTransitionLead`), visits with
  confirm/complete/cancel, status history + notes. `/app/agent/schedule`: day-view with date nav + visit actions.
- **Admin** `/app/admin`: funnel KPIs (lead→visit→won), leads-by-source (bar) + leads-over-time (line) charts,
  status breakdown, avg response, stale count, agent performance table. `/app/admin/leads`: all leads + assign.
- All agent data is **SQL-scoped** by `assigned_agent_id`; admin sees all. Sensitive actions audited.
- Visit confirm/complete/cancel is transactional; cancel releases capacity (guarded, never < 0).

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ **61/61** (adds analytics 7) |
| `pnpm test:e2e` | ✅ **22/22** (auth 5, catalog 4, content 5, booking 2, crm 4, smoke 2) |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **71.3/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ routes incl. /app/agent(+leads/[id], schedule), /app/admin(+leads) |

## 6. Bug found & fixed
- Schedule day-view crashed with `ERR_INVALID_ARG_TYPE: Received an instance of Date` because a raw
  `sql` comparison passed a JS `Date`. Fixed by using drizzle typed operators `gte`/`lt` on the
  `timestamptz` column. (Surfaced by E2E — good catch.)

## 7. Limitations still present
- **M6–M9 not implemented**: premium landing choreography, i18n/theme polish, full hardening, deploy.
- `avgTimeToVisitMs` intentionally returns null (visit-timestamp join deferred); funnel/conversion,
  avg response, stale, and agent performance are implemented.
- Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M6 (Premium Landing)
- Cinematic landing: large architectural hero with Ken-Burns + lazy GSAP/Lenis (dynamic import, ssr:false),
  optional subtle 3D (R3F lazy) with static fallback; stats count-up; reveals; editorial sections; strict
  perf guardrail (no heavy JS in app pages; shared JS budget). Then M7 i18n/theme, M8 hardening, M9 deploy.
