# ADR-0003 — Booking integrity: atomic capacity, one-active-visit, idempotency

## Status
Accepted (M0). Core of the business system.

## Context
Visit slots are capacity-limited. Concurrent requests must never over-book. The earlier
`UNIQUE(lead_id, slot_id)` was unsound: it blocks legitimate re-booking after a cancellation and
does not prevent a lead holding **two different** active visits. Retries (double-click, network
retry, timeout resend) must be safe.

## Decision
1. **Atomic capacity reservation** via conditional UPDATE inside a transaction:
   ```sql
   UPDATE visit_slots
      SET booked_count = booked_count + 1
    WHERE id = $1 AND is_active = TRUE AND booked_count < capacity
   RETURNING id;
   ```
   0 rows ⇒ slot full ⇒ reject; the whole transaction rolls back (no orphan lead/visit).
2. **One active visit per lead** via **partial unique index**:
   ```sql
   CREATE UNIQUE INDEX visits_one_active_per_lead
     ON visits (lead_id) WHERE status IN ('scheduled','confirmed');
   ```
   Cancelled/completed history is preserved and never blocks a legitimate re-book.
3. **Idempotency keys** for booking requests (`idempotency_keys` table): unique `key` + payload
   `request_hash`; same key+hash ⇒ replay stored result; same key+different hash ⇒ 409.
4. **Cancel**: lock visit, verify status, set `cancelled`, `booked_count = booked_count - 1`
   (guarded `WHERE booked_count > 0`), single transaction.
5. **Reschedule**: reserve new slot → release old → update visit, all in one transaction; rollback on
   any failure. Never `booked_count < 0`, never `> capacity` (CHECK + guarded updates).

## Capacity definition
One slot = a visit time-window at a meeting point. `capacity` = max bookings accepted in that window
(demo default 1). Agent assignment is a separate operational concern and is **not** implied by
capacity. (If per-agent capacity is ever needed, a new ADR must define the model first.)

## Rationale
- Conditional UPDATE + partial index are DB-authoritative, robust under concurrency, and simple.
- Idempotency prevents duplicate visits from retries without harming legit re-booking.

## Alternatives
- `SELECT ... FOR UPDATE` then insert — heavier; still needs capacity check. Conditional UPDATE is
  equivalent and simpler.
- `UNIQUE(lead_id, slot_id)` — rejected (unsound, blocks re-booking).
- Application-only locking — rejected (not safe across serverless instances).

## Trade-offs / Consequences
- Requires a transaction and careful counter guarding → covered by concurrency tests.
- Must keep `booked_count` consistent on every path (book/cancel/reschedule) → tested.
- Timezone: `timestamptz`, business TZ **Asia/Jakarta**.
