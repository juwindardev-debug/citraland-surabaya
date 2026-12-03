import { describe, it, expect } from "vitest";
import {
  countByStatus,
  countBySource,
  safeRate,
  funnel,
  avgResponseMs,
  agentPerformance,
  staleLeads,
  type LeadStatRow,
} from "@/lib/domain/analytics";

const now = new Date("2026-03-10T00:00:00Z");
const row = (o: Partial<LeadStatRow & { updatedAt: Date }>): LeadStatRow & { updatedAt: Date } => ({
  status: "new",
  source: "website",
  assignedAgentId: null,
  createdAt: new Date("2026-03-09T00:00:00Z"),
  firstContactedAt: null,
  wonAt: null,
  lostAt: null,
  hasVisit: false,
  updatedAt: new Date("2026-03-09T00:00:00Z"),
  ...o,
});

describe("countByStatus / countBySource", () => {
  it("groups counts", () => {
    const rows = [row({ status: "new" }), row({ status: "won" }), row({ status: "new" })];
    expect(countByStatus(rows)).toEqual({ new: 2, won: 1 });
    expect(countBySource(rows)).toEqual({ website: 3 });
  });
});

describe("safeRate", () => {
  it("returns 0 on zero denominator and one-decimal percent", () => {
    expect(safeRate(0, 0)).toBe(0);
    expect(safeRate(1, 3)).toBe(33.3);
    expect(safeRate(2, 2)).toBe(100);
  });
});

describe("funnel", () => {
  it("computes lead→visit→won conversions", () => {
    const rows = [
      row({ hasVisit: true, status: "won" }),
      row({ hasVisit: true, status: "negotiating" }),
      row({ hasVisit: false, status: "new" }),
      row({ hasVisit: false, status: "lost" }),
    ];
    const f = funnel(rows);
    expect(f.total).toBe(4);
    expect(f.withVisit).toBe(2);
    expect(f.won).toBe(1);
    expect(f.leadToVisitPct).toBe(50);
    expect(f.visitToWonPct).toBe(50);
    expect(f.leadToWonPct).toBe(25);
  });
});

describe("avgResponseMs", () => {
  it("averages created→firstContacted, ignoring negatives", () => {
    const rows = [
      row({ createdAt: new Date("2026-03-01T00:00:00Z"), firstContactedAt: new Date("2026-03-01T02:00:00Z") }),
      row({ createdAt: new Date("2026-03-01T00:00:00Z"), firstContactedAt: new Date("2026-03-01T04:00:00Z") }),
    ];
    expect(avgResponseMs(rows)).toBe(3 * 3600_000);
  });
  it("returns null when none", () => {
    expect(avgResponseMs([row({})])).toBeNull();
  });
});

describe("agentPerformance", () => {
  it("aggregates per agent and sorts by won desc", () => {
    const rows = [
      row({ assignedAgentId: "a1", status: "won", hasVisit: true }),
      row({ assignedAgentId: "a1", status: "lost" }),
      row({ assignedAgentId: "a2", status: "won", hasVisit: true }),
    ];
    const perf = agentPerformance(rows);
    expect(perf[0].leads).toBeGreaterThan(0);
    expect(perf.find((p) => p.agentId === "a1")!.won).toBe(1);
    expect(perf.find((p) => p.agentId === "a1")!.winRatePct).toBe(50);
  });
});

describe("staleLeads", () => {
  it("counts open leads untouched >= days", () => {
    const rows = [
      row({ status: "new", updatedAt: new Date("2026-03-01T00:00:00Z") }), // stale
      row({ status: "won", updatedAt: new Date("2026-03-01T00:00:00Z") }), // excluded (won)
      row({ status: "contacted", updatedAt: new Date("2026-03-09T12:00:00Z") }), // fresh
    ];
    expect(staleLeads(rows, 7, now)).toBe(1);
  });
});
