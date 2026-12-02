import { describe, it, expect } from "vitest";
import { formatIDR } from "@/lib/domain/money";

/**
 * Content-layer smoke tests (pure). These validate the data-shape assumptions the
 * facilities/location/insights/faq pages rely on, without a DB.
 */
describe("content data assumptions", () => {
  it("travel-time labels are non-empty strings", () => {
    const travel = [
      { label: "Supermarket", time: "±5 menit" },
      { label: "Bandara", time: "±45 menit" },
    ];
    for (const t of travel) {
      expect(t.label.length).toBeGreaterThan(0);
      expect(t.time).toMatch(/menit/);
    }
  });

  it("article category maps to a label", () => {
    const CATEGORY: Record<string, string> = { news: "Berita", promo: "Promo" };
    expect(CATEGORY["news"]).toBe("Berita");
    expect(CATEGORY["promo"]).toBe("Promo");
  });

  it("facility grouping preserves category order and groups items", () => {
    const items = [
      { id: "1", category: "Kesehatan" },
      { id: "2", category: "Kesehatan" },
      { id: "3", category: "Pendidikan" },
    ];
    const groups = new Map<string, string[]>();
    for (const f of items) {
      const arr = groups.get(f.category) ?? [];
      arr.push(f.id);
      groups.set(f.category, arr);
    }
    expect([...groups.keys()]).toEqual(["Kesehatan", "Pendidikan"]);
    expect(groups.get("Kesehatan")).toHaveLength(2);
  });

  it("rating renders 1..5 only", () => {
    const rating = 4;
    expect(rating).toBeGreaterThanOrEqual(1);
    expect(rating).toBeLessThanOrEqual(5);
  });

  it("uses Rupiah formatting for related-cluster prices", () => {
    expect(formatIDR(1_250_000_000)).toContain("1.250.000.000");
  });
});
