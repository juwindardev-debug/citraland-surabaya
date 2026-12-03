/**
 * CRM & funnel analytics helpers (pure, testable, no DB).
 * Percentages/conversions are computed here so they are unit-tested and consistent.
 */
import type { LeadStatus } from "./lead";

export interface LeadStatRow {
  status: LeadStatus;
  source: string;
  assignedAgentId: string | null;
  createdAt: Date;
  firstContactedAt: Date | null;
  wonAt: Date | null;
  lostAt: Date | null;
  hasVisit: boolean;
}

/** Count leads grouped by status. */
export function countByStatus(rows: Pick<LeadStatRow, "status">[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) out[r.status] = (out[r.status] ?? 0) + 1;
  return out;
}

/** Count leads grouped by source. */
export function countBySource(rows: Pick<LeadStatRow, "source">[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) out[r.source] = (out[r.source] ?? 0) + 1;
  return out;
}

export function safeRate(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 1000) / 10; // one decimal percent
}

/** Funnel conversions (percent). */
export function funnel(rows: LeadStatRow[]) {
  const total = rows.length;
  const withVisit = rows.filter((r) => r.hasVisit).length;
  const won = rows.filter((r) => r.status === "won").length;
  return {
    total,
    withVisit,
    won,
    leadToVisitPct: safeRate(withVisit, total),
    visitToWonPct: safeRate(won, withVisit),
    leadToWonPct: safeRate(won, total),
  };
}

function avgMs(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

/** Average lead response time (created → first contacted) in ms. */
export function avgResponseMs(rows: LeadStatRow[]): number | null {
  return avgMs(
    rows
      .filter((r) => r.firstContactedAt && r.createdAt)
      .map((r) => r.firstContactedAt!.getTime() - r.createdAt.getTime())
      .filter((v) => v >= 0),
  );
}

/** Average time from lead creation to a booked visit — approximated by leads that have a visit
 * and were contacted; we use won/visit signals where timestamps exist. Returns null if unknown. */
export function avgTimeToVisitMs(_rows: LeadStatRow[]): number | null {
  // We don't have visit timestamps here; approximate response→visit is not derivable purely.
  // Kept for API completeness; caller may pass visit timestamps in a future revision.
  return null;
}

/** Per-agent performance: assigned leads, won, visits. */
export function agentPerformance(rows: LeadStatRow[]): { agentId: string; leads: number; visits: number; won: number; winRatePct: number }[] {
  const map = new Map<string, { leads: number; visits: number; won: number }>();
  for (const r of rows) {
    if (!r.assignedAgentId) continue;
    const cur = map.get(r.assignedAgentId) ?? { leads: 0, visits: 0, won: 0 };
    cur.leads += 1;
    if (r.hasVisit) cur.visits += 1;
    if (r.status === "won") cur.won += 1;
    map.set(r.assignedAgentId, cur);
  }
  return [...map.entries()]
    .map(([agentId, v]) => ({ agentId, ...v, winRatePct: safeRate(v.won, v.leads) }))
    .sort((a, b) => b.won - a.won || b.leads - a.leads);
}

/** Stale leads: not won/lost and untouched for >= days. */
export function staleLeads(rows: (LeadStatRow & { updatedAt: Date })[] , days = 7, now = new Date()): number {
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return rows.filter((r) => r.status !== "won" && r.status !== "lost" && r.updatedAt.getTime() < cutoff).length;
}
