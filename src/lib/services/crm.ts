/**
 * CRM & analytics service (server-only).
 *  - Agent: assigned leads (SQL-scoped), lead detail (+ status history + visits), status update
 *    (transaction + lead_status_history), notes (as status-history note), visit status updates.
 *  - Admin: funnel analytics across all leads, agent performance, assignment.
 */
import { and, asc, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { qref } from "@/lib/db/sql-helpers";
import {
  leads,
  leadStatusHistory,
  visits,
  visitSlots,
  agents,
  users,
  clusters,
} from "@/lib/db/schema";
import { canTransitionLead, type LeadStatus } from "@/lib/domain/lead";
import { countByStatus, countBySource, funnel, avgResponseMs, agentPerformance, staleLeads, type LeadStatRow } from "@/lib/domain/analytics";

export class CrmError extends Error {}

/* --------------------------------- agent ---------------------------------- */
export interface AgentLeadRow {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  city: string | null;
  status: LeadStatus;
  source: string;
  clusterName: string | null;
  createdAt: Date;
  hasActiveVisit: boolean;
}

export async function listAgentLeads(agentId: string): Promise<AgentLeadRow[]> {
  const rows = await db
    .select({
      id: leads.id,
      code: leads.code,
      name: leads.name,
      phone: leads.phone,
      email: leads.email,
      city: leads.city,
      status: leads.status,
      source: leads.source,
      clusterName: clusters.name,
      createdAt: leads.createdAt,
      hasActiveVisit: sql<boolean>`exists (select 1 from ${visits} where ${visits.leadId} = ${qref(leads.id)} and ${visits.status} in ('scheduled','confirmed'))`,
    })
    .from(leads)
    .leftJoin(clusters, eq(clusters.id, leads.clusterId))
    .where(eq(leads.assignedAgentId, agentId))
    .orderBy(desc(leads.createdAt));
  return rows as AgentLeadRow[];
}

export interface LeadDetail {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  city: string | null;
  message: string | null;
  status: LeadStatus;
  source: string;
  assignedAgentId: string | null;
  clusterName: string | null;
  createdAt: Date;
  utm: { source: string | null; medium: string | null; campaign: string | null };
  history: { id: string; oldStatus: string | null; newStatus: string; changedAt: Date; note: string | null }[];
  visits: { id: string; status: string; startsAt: Date; endsAt: Date; locationNote: string | null }[];
}

export async function getLeadDetail(leadId: string, opts: { agentId?: string } = {}): Promise<LeadDetail | null> {
  const where = opts.agentId
    ? and(eq(leads.id, leadId), eq(leads.assignedAgentId, opts.agentId))
    : eq(leads.id, leadId);
  const [l] = await db
    .select({
      id: leads.id,
      code: leads.code,
      name: leads.name,
      phone: leads.phone,
      email: leads.email,
      city: leads.city,
      message: leads.message,
      status: leads.status,
      source: leads.source,
      assignedAgentId: leads.assignedAgentId,
      clusterName: clusters.name,
      createdAt: leads.createdAt,
      utmSource: leads.utmSource,
      utmMedium: leads.utmMedium,
      utmCampaign: leads.utmCampaign,
    })
    .from(leads)
    .leftJoin(clusters, eq(clusters.id, leads.clusterId))
    .where(where)
    .limit(1);
  if (!l) return null;

  const history = await db
    .select({ id: leadStatusHistory.id, oldStatus: leadStatusHistory.oldStatus, newStatus: leadStatusHistory.newStatus, changedAt: leadStatusHistory.changedAt, note: leadStatusHistory.note })
    .from(leadStatusHistory)
    .where(eq(leadStatusHistory.leadId, leadId))
    .orderBy(asc(leadStatusHistory.changedAt));

  const visitRows = await db
    .select({ id: visits.id, status: visits.status, startsAt: visitSlots.startsAt, endsAt: visitSlots.endsAt, locationNote: visitSlots.locationNote })
    .from(visits)
    .innerJoin(visitSlots, eq(visitSlots.id, visits.slotId))
    .where(eq(visits.leadId, leadId))
    .orderBy(desc(visitSlots.startsAt));

  return {
    id: l.id,
    code: l.code,
    name: l.name,
    phone: l.phone,
    email: l.email,
    city: l.city,
    message: l.message,
    status: l.status,
    source: l.source,
    assignedAgentId: l.assignedAgentId,
    clusterName: l.clusterName,
    createdAt: l.createdAt,
    utm: { source: l.utmSource, medium: l.utmMedium, campaign: l.utmCampaign },
    history,
    visits: visitRows,
  };
}

/** Update a lead's status within a transaction, recording history. Scoped by agentId when provided. */
export async function updateLeadStatus(
  leadId: string,
  newStatus: LeadStatus,
  opts: { changedBy: string; agentId?: string; note?: string; setFirstContact?: boolean },
): Promise<void> {
  await db.transaction(async (tx) => {
    const where = opts.agentId ? and(eq(leads.id, leadId), eq(leads.assignedAgentId, opts.agentId)) : eq(leads.id, leadId);
    const [lead] = await tx.select({ id: leads.id, status: leads.status, firstContactedAt: leads.firstContactedAt }).from(leads).where(where).limit(1);
    if (!lead) throw new CrmError("Prospek tidak ditemukan.");
    const from = lead.status as LeadStatus;
    if (!canTransitionLead(from, newStatus)) throw new CrmError(`Tidak dapat mengubah status dari ${from} ke ${newStatus}.`);

    const set: Record<string, unknown> = { status: newStatus, updatedAt: new Date() };
    if (newStatus === "won") set.wonAt = new Date();
    if (newStatus === "lost") set.lostAt = new Date();
    if (opts.setFirstContact && !lead.firstContactedAt) set.firstContactedAt = new Date();

    await tx.update(leads).set(set).where(eq(leads.id, leadId));
    await tx.insert(leadStatusHistory).values({ leadId, oldStatus: from, newStatus, changedBy: opts.changedBy, note: opts.note ?? null });
  });
}

/** Add a follow-up note (recorded as a status-history entry with the same status). */
export async function addLeadNote(leadId: string, changedBy: string, note: string, agentId?: string): Promise<void> {
  const where = agentId ? and(eq(leads.id, leadId), eq(leads.assignedAgentId, agentId)) : eq(leads.id, leadId);
  const [lead] = await db.select({ id: leads.id, status: leads.status }).from(leads).where(where).limit(1);
  if (!lead) throw new CrmError("Prospek tidak ditemukan.");
  await db.insert(leadStatusHistory).values({ leadId, oldStatus: lead.status, newStatus: lead.status, changedBy, note });
}

/** Update a visit status (agent/admin) with capacity release on cancel and completion timestamp. */
export async function updateVisitStatus(visitId: string, to: "confirmed" | "completed" | "cancelled", changedBy: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [v] = await tx.select().from(visits).where(eq(visits.id, visitId)).limit(1);
    if (!v) throw new CrmError("Kunjungan tidak ditemukan.");
    if (to === "confirmed" && v.status !== "scheduled") throw new CrmError("Hanya kunjungan terjadwal yang bisa dikonfirmasi.");
    if (to === "completed" && v.status !== "confirmed" && v.status !== "scheduled") throw new CrmError("Kunjungan tidak dapat diselesaikan.");

    if (to === "cancelled") {
      if (v.status !== "scheduled" && v.status !== "confirmed") throw new CrmError("Kunjungan tidak dapat dibatalkan.");
      await tx.update(visits).set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() }).where(eq(visits.id, visitId));
      await tx.update(visitSlots).set({ bookedCount: sql`${visitSlots.bookedCount} - 1` }).where(and(eq(visitSlots.id, v.slotId), sql`${visitSlots.bookedCount} > 0`));
    } else if (to === "confirmed") {
      await tx.update(visits).set({ status: "confirmed", updatedAt: new Date() }).where(eq(visits.id, visitId));
    } else {
      await tx.update(visits).set({ status: "completed", completedAt: new Date(), updatedAt: new Date() }).where(eq(visits.id, visitId));
    }
    await tx.insert(leadStatusHistory).values({ leadId: v.leadId, oldStatus: null, newStatus: "visit_scheduled", changedBy, note: `Kunjungan: ${to}` });
  });
}

/** Agent's visits on a given day (Asia/Jakarta) — day view. */
export async function listAgentVisitsForDay(agentId: string, day: Date) {
  const start = new Date(day);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const rows = await db
    .select({
      visitId: visits.id,
      visitStatus: visits.status,
      leadId: leads.id,
      leadCode: leads.code,
      leadName: leads.name,
      startsAt: visitSlots.startsAt,
      endsAt: visitSlots.endsAt,
      locationNote: visitSlots.locationNote,
    })
    .from(visits)
    .innerJoin(leads, eq(leads.id, visits.leadId))
    .innerJoin(visitSlots, eq(visitSlots.id, visits.slotId))
    .where(and(eq(leads.assignedAgentId, agentId), gte(visitSlots.startsAt, start), lt(visitSlots.startsAt, end)))
    .orderBy(asc(visitSlots.startsAt));
  return rows;
}

/* --------------------------------- admin ---------------------------------- */
export interface AdminLeadRow {
  id: string;
  code: string;
  name: string;
  email: string;
  status: LeadStatus;
  source: string;
  agentName: string | null;
  assignedAgentId: string | null;
  createdAt: Date;
}

export async function listAllLeads(): Promise<AdminLeadRow[]> {
  return db
    .select({
      id: leads.id,
      code: leads.code,
      name: leads.name,
      email: leads.email,
      status: leads.status,
      source: leads.source,
      agentName: users.name,
      assignedAgentId: leads.assignedAgentId,
      createdAt: leads.createdAt,
    })
    .from(leads)
    .leftJoin(agents, eq(agents.id, leads.assignedAgentId))
    .leftJoin(users, eq(users.id, agents.userId))
    .orderBy(desc(leads.createdAt));
}

export async function listAgents() {
  return db
    .select({ id: agents.id, name: users.name, title: agents.title })
    .from(agents)
    .innerJoin(users, eq(users.id, agents.userId))
    .where(eq(agents.isActive, true));
}

export async function assignLead(leadId: string, agentId: string | null, changedBy: string): Promise<void> {
  const [lead] = await db.select({ id: leads.id, assignedAgentId: leads.assignedAgentId }).from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) throw new CrmError("Prospek tidak ditemukan.");
  await db.update(leads).set({ assignedAgentId: agentId, updatedAt: new Date() }).where(eq(leads.id, leadId));
  await db.insert(leadStatusHistory).values({ leadId, oldStatus: null, newStatus: (lead.assignedAgentId ? "contacted" : "new") as never, changedBy, note: agentId ? "Ditugaskan ke agent" : "Dilepas dari agent" });
}

export interface AdminAnalytics {
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  funnel: ReturnType<typeof funnel>;
  avgResponseMs: number | null;
  staleCount: number;
  agentPerf: { agentId: string; name: string; leads: number; visits: number; won: number; winRatePct: number }[];
  series: { date: string; leads: number }[];
  total: number;
}

export async function getAdminAnalytics(days = 30): Promise<AdminAnalytics> {
  const rows = await db
    .select({
      id: leads.id,
      status: leads.status,
      source: leads.source,
      assignedAgentId: leads.assignedAgentId,
      createdAt: leads.createdAt,
      updatedAt: leads.updatedAt,
      firstContactedAt: leads.firstContactedAt,
      wonAt: leads.wonAt,
      lostAt: leads.lostAt,
      hasVisit: sql<boolean>`exists (select 1 from ${visits} where ${visits.leadId} = ${qref(leads.id)})`,
    })
    .from(leads);

  const statRows: LeadStatRow[] = rows.map((r) => ({
    status: r.status as LeadStatus,
    source: r.source,
    assignedAgentId: r.assignedAgentId,
    createdAt: r.createdAt,
    firstContactedAt: r.firstContactedAt,
    wonAt: r.wonAt,
    lostAt: r.lostAt,
    hasVisit: !!r.hasVisit,
  }));

  const nameByAgent = new Map((await listAgents()).map((a) => [a.id, a.name]));
  const perf = agentPerformance(statRows).map((p) => ({ ...p, name: nameByAgent.get(p.agentId) ?? "—" }));

  // daily series of lead creation over the window
  const series: { date: string; leads: number }[] = [];
  const today = new Date();
  const map = new Map<string, number>();
  for (const r of rows) {
    const key = r.createdAt.toISOString().slice(0, 10);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, leads: map.get(key) ?? 0 });
  }

  return {
    byStatus: countByStatus(statRows),
    bySource: countBySource(statRows),
    funnel: funnel(statRows),
    avgResponseMs: avgResponseMs(statRows),
    staleCount: staleLeads(rows.map((r) => ({ ...r, status: r.status as LeadStatus })) as never, 7),
    agentPerf: perf,
    series,
    total: statRows.length,
  };
}
