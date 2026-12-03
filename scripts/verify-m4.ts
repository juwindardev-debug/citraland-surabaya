/**
 * M4 verification harness — proves booking integrity (ADR-0003).
 * Run: pnpm exec tsx scripts/verify-m4.ts
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, client } from "../src/lib/db";
import { visitSlots, visits } from "../src/lib/db/schema";
import {
  createBooking,
  cancelVisit,
  rescheduleVisit,
  SlotFullError,
  IdempotencyConflictError,
} from "../src/lib/services/booking";

let pass = 0;
let fail = 0;
function ok(label: string, cond: boolean) {
  if (cond) { pass++; console.log("  OK   " + label); }
  else { fail++; console.log("  FAIL " + label); }
}

async function makeSlot(capacity: number, offsetMin: number) {
  const startsAt = new Date(Date.now() + offsetMin * 60_000);
  const endsAt = new Date(startsAt.getTime() + 60 * 60_000);
  const [s] = await db.insert(visitSlots).values({ startsAt, endsAt, capacity, locationNote: "verify-m4" }).returning();
  return s;
}
async function slotCounts(id: string) {
  const [s] = await db.select({ booked: visitSlots.bookedCount, cap: visitSlots.capacity }).from(visitSlots).where(eq(visitSlots.id, id)).limit(1);
  return s;
}
async function visitsForSlot(id: string) {
  const rows = await db.select({ id: visits.id, status: visits.status }).from(visits).where(eq(visits.slotId, id));
  return rows;
}
function bookingInput(slotId: string, key: string, email: string) {
  return {
    name: "Verifikasi M4",
    phone: "081300009999",
    email,
    city: "Surabaya",
    clusterId: "",
    houseTypeId: "",
    message: "",
    consentMarketing: true,
    utmSource: "verify",
    utmMedium: "",
    utmCampaign: "",
    utmContent: "",
    referrer: "",
    landingPage: "/verify",
    slotId,
    idempotencyKey: key,
  };
}

async function main() {
  // unique-ish base offset to avoid clashing with seed slots
  const base = 100000 + Math.floor(Math.random() * 1000) * 100;

  console.log("=== 1) Atomic capacity + slot-full rejection ===");
  const s1 = await makeSlot(1, base);
  const b1 = await createBooking(bookingInput(s1.id, randomUUID(), "v1a@example.test"));
  let c1 = await slotCounts(s1.id);
  ok("first booking succeeds; booked=1", !!b1.reference && c1.booked === 1);
  let threwFull = false;
  try { await createBooking(bookingInput(s1.id, randomUUID(), "v1b@example.test")); }
  catch (e) { threwFull = e instanceof SlotFullError; }
  c1 = await slotCounts(s1.id);
  const v1 = await visitsForSlot(s1.id);
  ok("second booking on full slot throws SlotFullError", threwFull);
  ok("booked stays 1 (no over-book) and only 1 visit", c1.booked === 1 && v1.length === 1);

  console.log("=== 2) Idempotency: same key+payload replays; diff payload rejected ===");
  const s2 = await makeSlot(5, base + 1000);
  const key = randomUUID();
  const r2a = await createBooking(bookingInput(s2.id, key, "v2@example.test"));
  const r2b = await createBooking(bookingInput(s2.id, key, "v2@example.test"));
  const c2 = await slotCounts(s2.id);
  ok("replay returns same reference", r2a.reference === r2b.reference);
  ok("replay does NOT consume a second seat (booked=1)", c2.booked === 1);
  let threwConflict = false;
  try { await createBooking(bookingInput(s2.id, key, "DIFFERENT@example.test")); }
  catch (e) { threwConflict = e instanceof IdempotencyConflictError; }
  ok("same key + different payload throws IdempotencyConflictError", threwConflict);

  console.log("=== 3) One active visit per lead (partial unique index) ===");
  const s3 = await makeSlot(5, base + 2000);
  const s3b = await makeSlot(5, base + 3000);
  const r3 = await createBooking(bookingInput(s3.id, randomUUID(), "v3@example.test"));
  // find the lead for this visit and try to add a second active visit directly
  const [v3] = await db.select({ leadId: visits.leadId }).from(visits).where(eq(visits.id, r3.visitId)).limit(1);
  let threwDup = false;
  try { await db.insert(visits).values({ leadId: v3.leadId, slotId: s3b.id, status: "scheduled" }); }
  catch { threwDup = true; }
  ok("second active visit for same lead rejected by DB", threwDup);

  console.log("=== 4) Cancel releases capacity exactly once ===");
  const s4 = await makeSlot(1, base + 4000);
  const r4 = await createBooking(bookingInput(s4.id, randomUUID(), "v4@example.test"));
  const [v4] = await db.select({ leadId: visits.leadId }).from(visits).where(eq(visits.id, r4.visitId)).limit(1);
  await cancelVisit(r4.visitId, v4.leadId);
  let c4 = await slotCounts(s4.id);
  ok("cancel releases seat (booked=0)", c4.booked === 0);
  let threwDoubleCancel = false;
  try { await cancelVisit(r4.visitId, v4.leadId); } catch { threwDoubleCancel = true; }
  c4 = await slotCounts(s4.id);
  ok("double cancel rejected; booked stays 0 (never negative)", threwDoubleCancel && c4.booked === 0);

  console.log("=== 5) Reschedule: reserve new + release old atomically ===");
  const s5a = await makeSlot(1, base + 5000);
  const s5b = await makeSlot(1, base + 6000);
  const r5 = await createBooking(bookingInput(s5a.id, randomUUID(), "v5@example.test"));
  const [v5] = await db.select({ leadId: visits.leadId }).from(visits).where(eq(visits.id, r5.visitId)).limit(1);
  await rescheduleVisit(r5.visitId, v5.leadId, s5b.id);
  const ca = await slotCounts(s5a.id);
  const cb = await slotCounts(s5b.id);
  const [v5after] = await db.select({ slotId: visits.slotId }).from(visits).where(eq(visits.id, r5.visitId)).limit(1);
  ok("old slot released (0), new slot reserved (1), visit updated", ca.booked === 0 && cb.booked === 1 && v5after.slotId === s5b.id);

  console.log("=== 6) Concurrency: N parallel bookings on capacity-1 slot ===");
  const s6 = await makeSlot(1, base + 7000);
  const N = 12;
  const results = await Promise.allSettled(
    Array.from({ length: N }, (_, i) => createBooking(bookingInput(s6.id, randomUUID(), `race${i}@example.test`))),
  );
  const successes = results.filter((r) => r.status === "fulfilled").length;
  const fullErrors = results.filter((r) => r.status === "rejected" && (r.reason instanceof SlotFullError)).length;
  const c6 = await slotCounts(s6.id);
  const v6 = await visitsForSlot(s6.id);
  ok(`exactly 1 success (got ${successes})`, successes === 1);
  ok(`others SlotFullError (got ${fullErrors})`, fullErrors === N - 1);
  ok(`booked=1 and exactly 1 visit (got booked=${c6.booked}, visits=${v6.length})`, c6.booked === 1 && v6.length === 1);

  console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
  if (fail > 0) process.exitCode = 1;
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await client.end(); });
