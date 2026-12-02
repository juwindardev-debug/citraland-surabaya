/**
 * Money helpers — integer Rupiah (BIGINT), no floats (ADR-0004).
 *
 * Property prices are whole rupiah and fit within JS safe-integer range
 * (Number.MAX_SAFE_INTEGER ≈ 9.0e15 ≫ any realistic price), so we store/serialize
 * as `number` and format with Intl. All arithmetic is integer-only.
 */

/** Format integer rupiah as Indonesian currency, e.g. 1500000000 -> "Rp 1.500.000.000". */
export function formatIDR(rupiah: number): string {
  if (!Number.isFinite(rupiah)) return "—";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.trunc(rupiah));
}

/** Compact display for large prices, e.g. 1500000000 -> "Rp 1,5 M". */
export function formatIDRCompact(rupiah: number): string {
  if (!Number.isFinite(rupiah)) return "—";
  const v = Math.trunc(rupiah);
  if (v >= 1_000_000_000) return `Rp ${(v / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  if (v >= 1_000_000) return `Rp ${(v / 1_000_000).toFixed(0)} jt`;
  if (v >= 1_000) return `Rp ${(v / 1_000).toFixed(0)} rb`;
  return `Rp ${v}`;
}

/** Assert a value is a non-negative integer rupiah amount (guard at boundaries). */
export function assertRupiah(value: number): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Invalid rupiah amount: ${value}`);
  }
  return value;
}
