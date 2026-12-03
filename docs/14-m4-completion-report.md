# 14 — M4 Completion Report (Lead & Booking — core)

> Factual report for Milestone **M4** only. M5–M9 remain **not implemented**.

## 1. What changed & why
Implemented the **core business system**: lead capture + **Book a Site Visit** with real data
integrity (atomic capacity, one-active-visit-per-lead, idempotency, transactional cancel/reschedule,
guest access) per ADR-0003.

## 2. Files created
- Domain: `src/lib/domain/lead.ts` (lead status transitions, canonicalize/hashPayload for idempotency,
  `formatSlotWib` Asia/Jakarta, `isUpcoming`).
- Validators: `src/lib/validators/booking.ts` (lead + booking schemas).
- Service: `src/lib/services/booking.ts` — `createBooking` (tx: idempotency gate → lead → conditional
  slot UPDATE → visit → status history → consent → mark idempotent), `submitLead`, `cancelVisit`,
  `rescheduleVisit`, `listUpcomingSlots`, `listCustomerVisits`, `getVisitByGuestToken`,
  `getLeadIdByToken`, `getLeadIdForVisit`.
- Actions: `src/lib/actions/booking.ts` (submitLead, bookVisit, cancel, reschedule + rate limit + audit),
  `src/lib/actions/booking-guest.ts` (token-based cancel/reschedule).
- UI: `(marketing)/book/{page,booking-flow}`, `(marketing)/booking/[token]/{page,guest-manage}`,
  `(app)/account/visits/{page,cancel-visit-button}`, `(marketing)/clusters/[slug]/lead-form.tsx`.
- Harness: `scripts/verify-m4.ts` (integrity proof).
- Tests: `tests/unit/lead.test.ts`, `tests/e2e/booking.spec.ts`.

## 3. Files modified
- `(marketing)/clusters/[slug]/page.tsx` (Book CTA + LeadForm in aside), `components/site/site-header.tsx`
  (Book a Visit CTA), `replica/recon/features.csv`.

## 4. Integrity implementation (ADR-0003)
- **Atomic capacity**: `UPDATE visit_slots SET booked_count = booked_count + 1 WHERE id=$1 AND is_active
  AND booked_count < capacity RETURNING id` → 0 rows ⇒ `SlotFullError`; whole tx rolls back (no orphan lead/visit).
- **One active visit per lead**: partial unique index `visits_one_active_per_lead` (cancelled/completed history preserved).
- **Idempotency**: `idempotency_keys` unique key + sha256 payload hash; same key+payload replays stored result
  (no second seat); same key+different payload ⇒ `IdempotencyConflictError`. `onConflictDoNothing` serializes
  concurrent duplicates.
- **Cancel**: transactional, guarded decrement (`booked_count > 0`), status→cancelled, never negative, once.
- **Reschedule**: reserve new (conditional) → release old → update visit, all in one tx.
- **Guest access**: 32-byte random token; only **sha256 hash** stored; 30-day expiry; `/booking/[token]` manage page.

## 5. Tests run — actual results
| Command | Result |
|---|---|
| `pnpm typecheck` | ✅ 0 errors |
| `pnpm lint` | ✅ 0 problems |
| `pnpm test` | ✅ **54/54** (adds lead 7) |
| `pnpm exec tsx scripts/verify-m4.ts` | ✅ **13/13** integrity checks |
| `pnpm test:e2e` | ✅ **18/18** (auth 5, catalog 4, content 5, booking 2, smoke 2) — booking guest→/booking/[token] + a11y |
| `pnpm gates` | ✅ contrast 16 pairs × (light+dark) 0 failing AA; parity **57.4/100** |
| `pnpm audit --prod` | ✅ 0 vulnerabilities |
| `next build` | ✅ routes incl. /book, /booking/[token] |

**verify-m4 highlights:** atomic slot-full rejection; idempotent replay (no 2nd seat) + conflict on diff payload;
one-active-visit DB rejection; cancel releases once (double-cancel safe, never <0); atomic reschedule;
**concurrency: 12 parallel bookings on capacity-1 slot → exactly 1 success, 11 SlotFullError, booked=1**.

## 6. Notes / decisions
- Booking result returns the **guest token once** (in the success message) so guests can manage via
  `/booking/<token>`; registered users also see visits in `/account/visits`. Tokens are hashed at rest.
- Slot times stored `timestamptz`, displayed in **Asia/Jakarta** (WIB).
- Capacity = bookings per window (demo default 1); agent assignment is separate (M5).

## 7. Limitations still present
- **M5–M9 not implemented**: agent CRM pipeline + calendar, admin analytics, premium landing choreography,
  i18n/theme polish, full hardening, deploy.
- Registered-customer reschedule UI on `/account/visits` shows cancel; reschedule is available via guest
  manage page and the API/action (UI reschedule for logged-in users can be added in M5 alongside calendar).
- Lead attribution is captured but analytics land in M5. Local docker DB only (Neon/prod = M9).

## 8. Blockers
- None.

## 9. Recommendation — M5 (CRM & Analytics)
- Agent dashboard: assigned leads pipeline (status transitions + history), notes, visit calendar (day view),
  confirm/complete. Admin: funnel analytics (leads by source/status, lead→visit→won conversion, avg response,
  time-to-visit, agent performance, stale pipeline) with recharts. Lead status history already recorded.
