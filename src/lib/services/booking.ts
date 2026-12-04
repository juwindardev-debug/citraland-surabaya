/**
 * Booking & lead service (server-only). THE core of the business system (ADR-0003).
 *
 * Integrity guarantees:
 *  - Atomic capacity reservation via conditional UPDATE (booked_count < capacity).
 *  - One active visit per lead (partial unique index visits_one_active_per_lead).
 *  - Idempotent booking (idempotency_keys; same key+payload replays; diff payload rejected).
 *  - Cancel releases capacity exactly once (guarded, never < 0).
 *  - Reschedule reserves new + releases old in one transaction.
 *  - Guest access via hashed, high-entropy token with expiry.
 */
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import {
  leads,
  leadStatusHistory,
  visitSlots,
  visits,
  consents,
  idempotencyKeys,
} from "@/lib/db/schema";
import { hashPayload } from "@/lib/domain/lead";
import { toLeadValues, type BookingInput, type LeadInput } from "@/lib/validators/booking";

export class BookingError extends Error {}
export class SlotFullError extends BookingError {}
export class IdempotencyConflictError extends BookingError {}
export class IdempotencyInProgressError extends BookingError {}
export class NotFoundError extends BookingError {}

function genLeadCode(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `LD-${ymd}-${rand}`;
}

function newGuestToken(): { plaintext: string; hash: string } {
  const plaintext = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(plaintext).digest("hex");
  return { plaintext, hash };
}
function hashToken(plaintext: string): string {
  return createHash("sha256").update(plaintext).digest("hex");
}

export interface UpcomingSlot {
  id: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  bookedCount: number;
  remaining: number;
  locationNote: string | null;
}

export async function listUpcomingSlots(limit = 60): Promise<UpcomingSlot[]> {
  const now = new Date();
  const rows = await db
    .select()
    .from(visitSlots)
    .where(and(eq(visitSlots.isActive, true), gte(visitSlots.startsAt, now)))
    .orderBy(asc(visitSlots.startsAt))
    .limit(limit);
  return rows.map((s) => ({
    id: s.id,
    startsAt: s.startsAt,
    endsAt: s.endsAt,
    capacity: s.capacity,
    bookedCount: s.bookedCount,
    remaining: Math.max(0, s.capacity - s.bookedCount),
    locationNote: s.locationNote,
  }));
}

export interface BookingResult {
  leadCode: string;
  reference: string;
  visitId: string;
  slotStartsAt: string;
  slotEndsAt: string;
  guestToken: string | null; // returned once (only on first creation)
}

/**
 * Create a booking atomically. `customerUserId` links a registered buyer (optional).
 */
export async function createBooking(
  input: BookingInput,
  opts: { customerUserId?: string | null } = {},
): Promise<BookingResult> {
  const leadValues = toLeadValues(input);
  const requestHash = hashPayload({
    name: leadValues.name,
    phone: leadValues.phone,
    email: leadValues.email,
    city: leadValues.city,
    clusterId: leadValues.clusterId,
    houseTypeId: leadValues.houseTypeId,
    slotId: input.slotId,
  });
  const idemKey = input.idempotencyKey;

  return db.transaction(async (tx) => {
    // 1) Idempotency gate — unique key serializes concurrent duplicates.
    const inserted = await tx
      .insert(idempotencyKeys)
      .values({ key: idemKey, scope: "booking", requestHash, status: "pending" })
      .onConflictDoNothing({ target: idempotencyKeys.key })
      .returning({ id: idempotencyKeys.id });

    if (inserted.length === 0) {
      const [existing] = await tx.select().from(idempotencyKeys).where(eq(idempotencyKeys.key, idemKey)).limit(1);
      if (!existing) throw new IdempotencyInProgressError("Permintaan sedang diproses. Coba lagi.");
      if (existing.requestHash !== requestHash) {
        throw new IdempotencyConflictError("Idempotency key dipakai dengan data berbeda.");
      }
      if (existing.status === "completed" && existing.responseJson) {
        // Replay stored result; guestToken is only known to the original caller.
        const stored = existing.responseJson as unknown as BookingResult;
        return { ...stored, guestToken: null };
      }
      throw new IdempotencyInProgressError("Permintaan sedang diproses. Coba lagi.");
    }

    // 2) Create the lead.
    const guest = newGuestToken();
    const guestExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const [lead] = await tx
      .insert(leads)
      .values({
        ...leadValues,
        code: genLeadCode(),
        source: "website",
        status: "visit_scheduled",
        customerUserId: opts.customerUserId ?? null,
        guestAccessTokenHash: guest.hash,
        guestTokenExpiresAt: guestExpires,
      })
      .returning({ id: leads.id, code: leads.code });

    // 3) Atomic capacity reservation.
    const reserved = await tx
      .update(visitSlots)
      .set({ bookedCount: sql`${visitSlots.bookedCount} + 1` })
      .where(
        and(
          eq(visitSlots.id, input.slotId),
          eq(visitSlots.isActive, true),
          sql`${visitSlots.bookedCount} < ${visitSlots.capacity}`,
        ),
      )
      .returning({ id: visitSlots.id, startsAt: visitSlots.startsAt, endsAt: visitSlots.endsAt });
    if (reserved.length === 0) throw new SlotFullError("Slot penuh atau tidak tersedia.");
    const slot = reserved[0];

    // 4) Create the visit (partial unique index enforces one active per lead).
    const [visit] = await tx
      .insert(visits)
      .values({ leadId: lead.id, slotId: slot.id, status: "scheduled" })
      .returning({ id: visits.id });

    // 5) Lead status history.
    await tx.insert(leadStatusHistory).values({
      leadId: lead.id,
      oldStatus: null,
      newStatus: "visit_scheduled",
      note: "Booking dibuat",
    });

    // 6) Consent (marketing) if given.
    if (input.consentMarketing) {
      await tx.insert(consents).values({ leadId: lead.id, type: "marketing", granted: true, policyVersion: "v1" });
    }

    const result: BookingResult = {
      leadCode: lead.code,
      reference: lead.code,
      visitId: visit.id,
      slotStartsAt: slot.startsAt.toISOString(),
      slotEndsAt: slot.endsAt.toISOString(),
      guestToken: guest.plaintext,
    };

    // 7) Mark idempotency complete.
    await tx
      .update(idempotencyKeys)
      .set({ status: "completed", responseJson: result as unknown as Record<string, unknown>, completedAt: new Date() })
      .where(eq(idempotencyKeys.key, idemKey));

    return result;
  });
}

export interface VisitView {
  visitId: string;
  status: string;
  leadCode: string;
  leadName: string;
  clusterName: string | null;
  startsAt: string;
  endsAt: string;
  locationNote: string | null;
  rescheduledAt: Date | null;
}

/** Cancel a visit (releases capacity exactly once). Scoped by leadId for ownership. */
export async function cancelVisit(visitId: string, leadId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [v] = await tx.select().from(visits).where(eq(visits.id, visitId)).limit(1);
    if (!v || v.leadId !== leadId) throw new NotFoundError("Kunjungan tidak ditemukan.");
    if (v.status !== "scheduled" && v.status !== "confirmed") throw new BookingError("Kunjungan tidak dapat dibatalkan.");

    await tx.update(visits).set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() }).where(eq(visits.id, visitId));
    await tx
      .update(visitSlots)
      .set({ bookedCount: sql`${visitSlots.bookedCount} - 1` })
      .where(and(eq(visitSlots.id, v.slotId), sql`${visitSlots.bookedCount} > 0`));
  });
}

/** Reschedule a visit atomically (reserve new slot, release old). */
export async function rescheduleVisit(visitId: string, leadId: string, newSlotId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [v] = await tx.select().from(visits).where(eq(visits.id, visitId)).limit(1);
    if (!v || v.leadId !== leadId) throw new NotFoundError("Kunjungan tidak ditemukan.");
    if (v.status !== "scheduled" && v.status !== "confirmed") throw new BookingError("Kunjungan tidak dapat dijadwalkan ulang.");
    if (v.slotId === newSlotId) return;

    const reserved = await tx
      .update(visitSlots)
      .set({ bookedCount: sql`${visitSlots.bookedCount} + 1` })
      .where(and(eq(visitSlots.id, newSlotId), eq(visitSlots.isActive, true), sql`${visitSlots.bookedCount} < ${visitSlots.capacity}`))
      .returning({ id: visitSlots.id });
    if (reserved.length === 0) throw new SlotFullError("Slot baru penuh atau tidak tersedia.");

    // release old
    await tx
      .update(visitSlots)
      .set({ bookedCount: sql`${visitSlots.bookedCount} - 1` })
      .where(and(eq(visitSlots.id, v.slotId), sql`${visitSlots.bookedCount} > 0`));

    await tx.update(visits).set({ slotId: newSlotId, rescheduledAt: new Date(), updatedAt: new Date() }).where(eq(visits.id, visitId));
  });
}

/** Resolve a lead + its active visit by guest token (hash lookup). */
export async function getVisitByGuestToken(plaintext: string): Promise<VisitView | null> {
  const hash = hashToken(plaintext);
  const [row] = await db.select().from(leads).where(eq(leads.guestAccessTokenHash, hash)).limit(1);
  if (!row) return null;
  if (row.guestTokenExpiresAt && row.guestTokenExpiresAt.getTime() < Date.now()) return null;

  const [v] = await db
    .select({
      visitId: visits.id,
      status: visits.status,
      startsAt: visitSlots.startsAt,
      endsAt: visitSlots.endsAt,
      locationNote: visitSlots.locationNote,
      rescheduledAt: visits.rescheduledAt,
    })
    .from(visits)
    .innerJoin(visitSlots, eq(visitSlots.id, visits.slotId))
    .where(and(eq(visits.leadId, row.id), inArray(visits.status, ["scheduled", "confirmed", "completed"])))
    .orderBy(desc(visits.createdAt))
    .limit(1);

  return {
    visitId: v?.visitId ?? "",
    status: v?.status ?? "none",
    leadCode: row.code,
    leadName: row.name,
    clusterName: null,
    startsAt: v?.startsAt ? v.startsAt.toISOString() : "",
    endsAt: v?.endsAt ? v.endsAt.toISOString() : "",
    locationNote: v?.locationNote ?? null,
    rescheduledAt: v?.rescheduledAt ?? null,
  };
}

/** Customer "My Visits": leads linked to this user with their active/latest visit. */
export async function listCustomerVisits(userId: string): Promise<VisitView[]> {
  const rows = await db
    .select({
      visitId: visits.id,
      status: visits.status,
      leadCode: leads.code,
      leadName: leads.name,
      startsAt: visitSlots.startsAt,
      endsAt: visitSlots.endsAt,
      locationNote: visitSlots.locationNote,
      rescheduledAt: visits.rescheduledAt,
    })
    .from(leads)
    .innerJoin(visits, eq(visits.leadId, leads.id))
    .innerJoin(visitSlots, eq(visitSlots.id, visits.slotId))
    .where(eq(leads.customerUserId, userId))
    .orderBy(asc(visitSlots.startsAt));

  return rows.map((r) => ({
    visitId: r.visitId,
    status: r.status,
    leadCode: r.leadCode,
    leadName: r.leadName,
    clusterName: null,
    startsAt: r.startsAt.toISOString(),
    endsAt: r.endsAt.toISOString(),
    locationNote: r.locationNote,
    rescheduledAt: r.rescheduledAt,
  }));
}

/** Lead-only capture (no booking). Returns the lead code. */
export async function submitLead(input: LeadInput, opts: { customerUserId?: string | null } = {}): Promise<{ code: string }> {
  const leadValues = toLeadValues(input);
  const [lead] = await db
    .insert(leads)
    .values({ ...leadValues, code: genLeadCode(), source: "website", status: "new", customerUserId: opts.customerUserId ?? null })
    .returning({ id: leads.id, code: leads.code });
  await db.insert(leadStatusHistory).values({ leadId: lead.id, oldStatus: null, newStatus: "new", note: "Prospek dibuat" });
  if (input.consentMarketing) {
    await db.insert(consents).values({ leadId: lead.id, type: "marketing", granted: true, policyVersion: "v1" });
  }
  return { code: lead.code };
}

/** Resolve leadId from a visitId (for ownership checks in actions). */
export async function getLeadIdForVisit(visitId: string): Promise<string | null> {
  const [v] = await db.select({ leadId: visits.leadId }).from(visits).where(eq(visits.id, visitId)).limit(1);
  return v?.leadId ?? null;
}

/** Resolve leadId from a guest token (hash + expiry). */
export async function getLeadIdByToken(plaintext: string): Promise<string | null> {
  if (!plaintext) return null;
  const hash = hashToken(plaintext);
  const [row] = await db
    .select({ id: leads.id, expires: leads.guestTokenExpiresAt })
    .from(leads)
    .where(eq(leads.guestAccessTokenHash, hash))
    .limit(1);
  if (!row) return null;
  if (row.expires && row.expires.getTime() < Date.now()) return null;
  return row.id;
}
