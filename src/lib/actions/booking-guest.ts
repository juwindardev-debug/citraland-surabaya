"use server";

import { cancelVisit, rescheduleVisit, getLeadIdByToken, getLeadIdForVisit, BookingError, SlotFullError, NotFoundError } from "@/lib/services/booking";
import { logAudit } from "@/lib/services/audit";
import type { ActionResult } from "./types";

/** Guest (token-based) cancel — no account required. */
export async function cancelVisitByTokenAction(token: string, visitId: string): Promise<ActionResult> {
  const leadId = await getLeadIdByToken(token);
  if (!leadId) return { error: "Tautan tidak valid atau kedaluwarsa." };
  // ensure the visit belongs to this lead
  const ownerLead = await getLeadIdForVisit(visitId);
  if (ownerLead !== leadId) return { error: "Kunjungan tidak ditemukan." };
  try {
    await cancelVisit(visitId, leadId);
    await logAudit({ action: "visit.cancelled.guest", entityType: "visit", entityId: visitId });
    return { success: "Kunjungan dibatalkan." };
  } catch (e) {
    if (e instanceof NotFoundError || e instanceof BookingError) return { error: e.message };
    throw e;
  }
}

/** Guest (token-based) reschedule. */
export async function rescheduleVisitByTokenAction(token: string, visitId: string, newSlotId: string): Promise<ActionResult> {
  const leadId = await getLeadIdByToken(token);
  if (!leadId) return { error: "Tautan tidak valid atau kedaluwarsa." };
  const ownerLead = await getLeadIdForVisit(visitId);
  if (ownerLead !== leadId) return { error: "Kunjungan tidak ditemukan." };
  try {
    await rescheduleVisit(visitId, leadId, newSlotId);
    await logAudit({ action: "visit.rescheduled.guest", entityType: "visit", entityId: visitId });
    return { success: "Jadwal kunjungan diperbarui." };
  } catch (e) {
    if (e instanceof SlotFullError) return { error: "Slot baru penuh. Pilih slot lain." };
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
}
