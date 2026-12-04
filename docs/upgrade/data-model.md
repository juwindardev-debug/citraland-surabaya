# Data Model — Changes During Upgrade

Base schema unchanged (18 tables, ADR-0003/0004/0005). Only **additive** columns were introduced.

## `facilities` (migration 0001)
| Column | Type | Notes |
|---|---|---|
| `highlights` | `jsonb` (string[]) | Facility highlight bullets (nullable). |
| `gallery` | `jsonb` ({url, alt}[]) | Facility photo gallery (nullable). |
| `map_x`, `map_y` | `numeric` | Illustrative masterplan position (nullable). |

Existing `image_url`, `description`, `icon`, `category` retained.

## `visits` (migration 0002)
| Column | Type | Notes |
|---|---|---|
| `rescheduled_at` | `timestamptz` | Set when a visit is rescheduled (nullable). Enables "Dijadwalkan ulang" display while `status` stays truthful (`scheduled`/`confirmed`). |

No enum changes. `visit_status` remains `scheduled|confirmed|completed|cancelled`; the display vocabulary (Pending/Terjadwal/Terkonfirmasi/Dijadwalkan ulang/Selesai/Dibatalkan) is derived in `domain/lead.ts` via `visitStatusLabel(status, rescheduledAt)`.

## Integrity (unchanged, verified)
- Atomic capacity via conditional UPDATE (`booked_count < capacity`).
- Partial unique `visits_one_active_per_lead` (`status in ('scheduled','confirmed')`).
- Idempotency keys (sha256 request hash).
- Cancel releases capacity once; reschedule reserves new + releases old atomically (now also stamps `rescheduled_at`).
- Verified by `scripts/verify-m4.ts` → **13/13**.

## Seed (synthetic demo)
- 6 clusters, 10 house types (each with gallery images; `floor_plan_url` null → labelled placeholder), 16 facilities (image + description + highlights + gallery + map coords), 5 articles (multi-paragraph demo bodies), 3 testimonials, FAQs, 10 slots, 5 leads, 1 visit.
- All data labelled illustrative/demo in UI.
