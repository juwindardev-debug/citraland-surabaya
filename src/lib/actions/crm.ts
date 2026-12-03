"use server";

import { revalidatePath } from "next/cache";
import { requireAgent, requireRole } from "@/lib/auth/session";
import { updateLeadStatus, addLeadNote, updateVisitStatus, assignLead, CrmError } from "@/lib/services/crm";
import { isLeadStatus } from "@/lib/domain/lead";
import { logAudit } from "@/lib/services/audit";
import type { ActionResult } from "./types";

/** Agent updates a lead's status (scoped to assigned agent). */
export async function updateLeadStatusAction(leadId: string, to: string, note?: string): Promise<ActionResult> {
  const { session, agent } = await requireAgent();
  if (!isLeadStatus(to)) return { error: "Status tidak valid." };
  try {
    await updateLeadStatus(leadId, to, {
      changedBy: session.user.id,
      agentId: session.user.role === "admin" ? undefined : agent.id,
      note,
      setFirstContact: to === "contacted",
    });
  } catch (e) {
    if (e instanceof CrmError) return { error: e.message };
    throw e;
  }
  await logAudit({ actorId: session.user.id, action: "lead.status_changed", entityType: "lead", entityId: leadId, metadata: { to } });
  revalidatePath("/app/agent");
  revalidatePath(`/app/agent/leads/${leadId}`);
  revalidatePath("/app/admin");
  return { success: "Status prospek diperbarui." };
}

export async function addLeadNoteAction(leadId: string, note: string): Promise<ActionResult> {
  const { session, agent } = await requireAgent();
  if (!note.trim()) return { error: "Catatan kosong." };
  try {
    await addLeadNote(leadId, session.user.id, note.trim(), session.user.role === "admin" ? undefined : agent.id);
  } catch (e) {
    if (e instanceof CrmError) return { error: e.message };
    throw e;
  }
  revalidatePath(`/app/agent/leads/${leadId}`);
  return { success: "Catatan ditambahkan." };
}

export async function updateVisitStatusAction(visitId: string, to: "confirmed" | "completed" | "cancelled"): Promise<ActionResult> {
  const { session } = await requireAgent();
  try {
    await updateVisitStatus(visitId, to, session.user.id);
  } catch (e) {
    if (e instanceof CrmError) return { error: e.message };
    throw e;
  }
  await logAudit({ actorId: session.user.id, action: `visit.${to}`, entityType: "visit", entityId: visitId });
  revalidatePath("/app/agent/schedule");
  revalidatePath("/app/agent");
  return { success: "Status kunjungan diperbarui." };
}

/** Admin assigns/reassigns a lead to an agent. */
export async function assignLeadAction(leadId: string, agentId: string | null): Promise<ActionResult> {
  const session = await requireRole("admin");
  try {
    await assignLead(leadId, agentId, session.user.id);
  } catch (e) {
    if (e instanceof CrmError) return { error: e.message };
    throw e;
  }
  await logAudit({ actorId: session.user.id, action: "lead.assigned", entityType: "lead", entityId: leadId, metadata: { agentId } });
  revalidatePath("/app/admin");
  revalidatePath("/app/admin/leads");
  return { success: "Prospek ditugaskan." };
}
