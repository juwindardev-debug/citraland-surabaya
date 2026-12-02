# ADR-0004 — Money as BIGINT integer Rupiah (no cents, no floats)

## Status
Accepted (M0).

## Context
Prior JDS projects used integer **cents** (`*_cents`). The master prompt requires **integer Rupiah**
with `BIGINT` (e.g. `price_from_idr BIGINT`, Rp1.500.000.000 → `1500000000`) and explicitly forbids
floating-point money.

## Decision
- Store all money as **`BIGINT` integer Rupiah** (`price_from_idr`, etc.). Column name suffix `_idr`.
- No decimals, no floats anywhere in money math. Arithmetic in JS uses **BigInt** (or safe integers
  where values fit), serialized to strings across server→client boundaries where needed.
- Format for display with `Intl.NumberFormat('id-ID', { style:'currency', currency:'IDR',
  maximumFractionDigits:0 })` → "Rp 1.500.000.000".

## Rationale
- Indonesian property prices are whole-rupiah, large (billions). BIGINT handles magnitude; integer
  Rupiah avoids rounding entirely.
- Matches local display conventions and the prompt's requirement.

## Alternatives
- Integer cents (prior projects) — rejected per prompt.
- `numeric`/decimal — heavier; unnecessary when values are whole rupiah.

## Trade-offs / Consequences
- BigInt does not JSON-serialize natively → services return numbers where safe (< 2^53) or strings;
  API/serialization helper documented. For realistic property prices (< ~9e15) `Number` is safe, but
  we keep a `formatIDR` helper + a `toBigInt`/`fromDb` boundary to be explicit.
- All money helpers live in `src/lib/domain/money.ts` (pure, unit-tested).
