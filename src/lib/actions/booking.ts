"use server";

import { requireUser, getSession } from "@/lib/auth/session";
import { bookingSchema, leadSchema } from "@/lib/validators/booking";
import {
  createBooking,
  submitLead,
  cancelVisit,
  rescheduleVisit,
  getLeadIdForVisit,
  BookingError,
  SlotFullError,
  IdempotencyConflictError,
  NotFoundError,
} from "@/lib/services/booking";
import { logAudit } from "@/lib/services/audit";
import { rateLimit } from "@/lib/rate-limit";
import type { ActionResult } from "./types";

function parseLead(fd: FormData) {
  return leadSchema.safeParse({
    name: fd.get("name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    city: fd.get("city") ?? "",
    clusterId: fd.get("clusterId") ?? "",
    houseTypeId: fd.get("houseTypeId") ?? "",
    message: fd.get("message") ?? "",
    consentMarketing: fd.get("consentMarketing") === "on",
    utmSource: fd.get("utmSource") ?? "",
    utmMedium: fd.get("utmMedium") ?? "",
    utmCampaign: fd.get("utmCampaign") ?? "",
    utmContent: fd.get("utmContent") ?? "",
    referrer: fd.get("referrer") ?? "",
    landingPage: fd.get("landingPage") ?? "",
  });
}

/** Lead-only capture ("request info"). */
export async function submitLeadAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = parseLead(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };

  const rl = rateLimit(`lead:${parsed.data.email.toLowerCase()}`, 6, 10 * 60_000);
  if (!rl.ok) return { error: "Terlalu banyak percobaan. Coba lagi nanti." };

  const session = await getSession();
  const { code } = await submitLead(parsed.data, { customerUserId: session?.user?.id ?? null });
  await logAudit({ actorId: session?.user?.id ?? null, action: "lead.created", entityType: "lead", metadata: { code } });
  return { success: `Terima kasih! Referensi prospek Anda: ${code}.` };
}

/** Book a site visit (multi-step form submit). */
export async function bookVisitAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const base = parseLead(formData);
  if (!base.success) return { error: base.error.issues[0]?.message ?? "Input tidak valid." };

  const slotId = String(formData.get("slotId") ?? "");
  const idempotencyKey = String(formData.get("idempotencyKey") ?? "");
  const parsed = bookingSchema.safeParse({ ...base.data, slotId, idempotencyKey });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };

  const rl = rateLimit(`book:${parsed.data.email.toLowerCase()}`, 6, 10 * 60_000);
  if (!rl.ok) return { error: "Terlalu banyak percobaan. Coba lagi nanti." };

  const session = await getSession();
  try {
    const res = await createBooking(parsed.data, { customerUserId: session?.user?.id ?? null });
    await logAudit({ actorId: session?.user?.id ?? null, action: "visit.booked", entityType: "visit", entityId: res.visitId, metadata: { code: res.reference } });
    // For guests, hand back the one-time token via the redirect target (kept out of URLs by using the reference).
    return { success: `Booking berhasil. Referensi: ${res.reference}. Simpan tautan kelola: /booking/${res.guestToken ?? ""}` };
  } catch (e) {
    if (e instanceof SlotFullError) return { error: "Slot yang dipilih sudah penuh. Silakan pilih slot lain." };
    if (e instanceof IdempotencyConflictError) return { error: "Permintaan tidak konsisten. Muat ulang halaman dan coba lagi." };
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
}

/** Cancel a visit — registered customer (ownership) or via guest token. */
export async function cancelVisitAction(visitId: string): Promise<ActionResult> {
  const session = await requireUser();
  const leadId = await getLeadIdForVisit(visitId);
  if (!leadId) return { error: "Kunjungan tidak ditemukan." };
  try {
    await cancelVisit(visitId, leadId);
    await logAudit({ actorId: session.user.id, action: "visit.cancelled", entityType: "visit", entityId: visitId });
    return { success: "Kunjungan dibatalkan." };
  } catch (e) {
    if (e instanceof NotFoundError) return { error: e.message };
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
}

/** Reschedule a visit — registered customer. */
export async function rescheduleVisitAction(visitId: string, newSlotId: string): Promise<ActionResult> {
  const session = await requireUser();
  const leadId = await getLeadIdForVisit(visitId);
  if (!leadId) return { error: "Kunjungan tidak ditemukan." };
  try {
    await rescheduleVisit(visitId, leadId, newSlotId);
    await logAudit({ actorId: session.user.id, action: "visit.rescheduled", entityType: "visit", entityId: visitId });
    return { success: "Jadwal kunjungan diperbarui." };
  } catch (e) {
    if (e instanceof SlotFullError) return { error: "Slot baru penuh. Pilih slot lain." };
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
}
