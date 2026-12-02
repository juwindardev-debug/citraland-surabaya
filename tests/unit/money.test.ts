import { describe, it, expect } from "vitest";
import { formatIDR, formatIDRCompact, assertRupiah } from "@/lib/domain/money";

describe("formatIDR (integer Rupiah)", () => {
  it("formats whole rupiah with id-ID grouping, no decimals", () => {
    const s = formatIDR(1_500_000_000);
    // Intl uses non-breaking dots/spaces; normalize before asserting.
    expect(s.replace(/\u00a0/g, " ")).toContain("1.500.000.000");
    expect(s).toContain("Rp");
    expect(s).not.toContain(",00");
  });

  it("formats zero and small amounts", () => {
    expect(formatIDR(0)).toContain("0");
    expect(formatIDR(980_000_000)).toContain("980.000.000");
  });

  it("is safe for large but realistic property prices (within JS safe int)", () => {
    const big = 9_000_000_000; // 9 miliar
    expect(Number.isSafeInteger(big)).toBe(true);
    expect(formatIDR(big)).toContain("9.000.000.000");
  });

  it("returns a dash for non-finite input", () => {
    expect(formatIDR(Number.NaN)).toBe("—");
  });
});

describe("formatIDRCompact", () => {
  it("uses M / jt / rb suffixes", () => {
    expect(formatIDRCompact(1_500_000_000)).toMatch(/1[,.]5 M/);
    expect(formatIDRCompact(25_000_000)).toContain("jt");
    expect(formatIDRCompact(250_000)).toContain("rb");
  });
});

describe("assertRupiah", () => {
  it("accepts non-negative integers", () => {
    expect(assertRupiah(1_250_000_000)).toBe(1_250_000_000);
    expect(assertRupiah(0)).toBe(0);
  });
  it("rejects negatives and non-integers (no float money)", () => {
    expect(() => assertRupiah(-1)).toThrow();
    expect(() => assertRupiah(1.5)).toThrow();
  });
});
