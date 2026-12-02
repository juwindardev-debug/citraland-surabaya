import { describe, it, expect } from "vitest";
import { clusterFormSchema, houseTypeFormSchema, toClusterValues, slugify } from "@/lib/validators/catalog";

describe("slugify", () => {
  it("lowercases, hyphenates, strips diacritics", () => {
    expect(slugify("Aria Residence")).toBe("aria-residence");
    expect(slugify("Café Déjà Vu!!")).toBe("cafe-deja-vu");
  });
});

describe("clusterFormSchema", () => {
  const valid = { name: "Aria Residence", tagline: "", description: "", status: "available" as const, locationNote: "", heroImageUrl: "", priceFromIdr: 1_250_000_000 };
  it("accepts valid input and coerces price", () => {
    const r = clusterFormSchema.safeParse({ ...valid, priceFromIdr: "1250000000" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.priceFromIdr).toBe(1_250_000_000);
  });
  it("rejects negative / non-integer price", () => {
    expect(clusterFormSchema.safeParse({ ...valid, priceFromIdr: -1 }).success).toBe(false);
    expect(clusterFormSchema.safeParse({ ...valid, priceFromIdr: 10.5 }).success).toBe(false);
  });
  it("rejects a bad image URL and an invalid status", () => {
    expect(clusterFormSchema.safeParse({ ...valid, heroImageUrl: "nope" }).success).toBe(false);
    expect(clusterFormSchema.safeParse({ ...valid, status: "weird" }).success).toBe(false);
  });
  it("toClusterValues converts empty strings to null and keeps integer Rupiah", () => {
    const r = clusterFormSchema.parse(valid);
    const v = toClusterValues(r);
    expect(v.priceFromIdr).toBe(1_250_000_000);
    expect(v.tagline).toBeNull();
    expect(v.heroImageUrl).toBeNull();
  });
});

describe("houseTypeFormSchema", () => {
  const valid = {
    clusterId: "123e4567-e89b-42d3-a456-426614174000",
    name: "Taman 36",
    bedrooms: 2,
    bathrooms: 1,
    landAreaM2: 72,
    buildAreaM2: 36,
    floors: 1,
    priceFromIdr: 1_250_000_000,
    floorPlanUrl: "",
    description: "",
  };
  it("accepts valid input", () => {
    expect(houseTypeFormSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects non-uuid cluster and negative areas", () => {
    expect(houseTypeFormSchema.safeParse({ ...valid, clusterId: "abc" }).success).toBe(false);
    expect(houseTypeFormSchema.safeParse({ ...valid, landAreaM2: -1 }).success).toBe(false);
  });
});
