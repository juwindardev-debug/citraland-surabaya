import { describe, it, expect } from "vitest";
import { parseClusterParams, clusterParamsToQuery, pageCount, isClusterStatus, isCatalogSort, PAGE_SIZE } from "@/lib/domain/catalog";
import { parseCompareIds, toggleCompare, compareHref, rowDiffers, MAX_COMPARE } from "@/lib/domain/compare";

describe("parseClusterParams", () => {
  it("defaults: newest, page 1, no filters", () => {
    const p = parseClusterParams({});
    expect(p).toMatchObject({ q: "", status: null, minPriceIdr: null, maxPriceIdr: null, sort: "newest", page: 1, pageSize: PAGE_SIZE });
  });
  it("parses q, status, price range (swaps inverted), sort, page", () => {
    const p = parseClusterParams({ q: "  aria ", status: "available", minPrice: "2000000000", maxPrice: "1000000000", sort: "price-asc", page: "2" });
    expect(p.q).toBe("aria");
    expect(p.status).toBe("available");
    expect(p.minPriceIdr).toBe(1_000_000_000);
    expect(p.maxPriceIdr).toBe(2_000_000_000);
    expect(p.sort).toBe("price-asc");
    expect(p.page).toBe(2);
  });
  it("ignores invalid status/sort and non-positive page", () => {
    const p = parseClusterParams({ status: "bogus", sort: "bogus", page: "0" });
    expect(p.status).toBeNull();
    expect(p.sort).toBe("newest");
    expect(p.page).toBe(1);
  });
});

describe("clusterParamsToQuery", () => {
  it("omits defaults", () => {
    expect(clusterParamsToQuery({ q: "x", sort: "newest", page: 1 })).toBe("q=x");
  });
  it("includes non-defaults", () => {
    expect(clusterParamsToQuery({ status: "sold_out", sort: "price-desc", page: 3 })).toBe("status=sold_out&sort=price-desc&page=3");
  });
});

describe("pageCount / guards", () => {
  it("computes pages", () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(PAGE_SIZE + 1)).toBe(2);
  });
  it("narrows statuses/sorts", () => {
    expect(isClusterStatus("available")).toBe(true);
    expect(isClusterStatus("x")).toBe(false);
    expect(isCatalogSort("price-asc")).toBe(true);
    expect(isCatalogSort("x")).toBe(false);
  });
});

describe("compare helpers", () => {
  it("parses, dedupes and caps at MAX_COMPARE", () => {
    expect(parseCompareIds("a,b,a,c,d")).toEqual(["a", "b", "c"]);
    expect(parseCompareIds("")).toEqual([]);
    expect(parseCompareIds(undefined)).toEqual([]);
  });
  it("toggles respecting the max", () => {
    expect(toggleCompare(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCompare(["a", "b"], "a")).toEqual(["b"]);
    const full = ["a", "b", "c"];
    expect(full.length).toBe(MAX_COMPARE);
    expect(toggleCompare(full, "d")).toEqual(full); // cannot exceed max
  });
  it("builds a compare href", () => {
    expect(compareHref(["a", "b", "c", "d"])).toBe("/compare?ids=a,b,c");
  });
  it("rowDiffers detects differences (case/space insensitive)", () => {
    expect(rowDiffers(["3", "3"])).toBe(false);
    expect(rowDiffers([" 3 ", "3"])).toBe(false);
    expect(rowDiffers(["3", "4"])).toBe(true);
    expect(rowDiffers(["Aria", "aria"])).toBe(false);
    expect(rowDiffers(["90 m²", "45 m²"])).toBe(true);
    expect(rowDiffers([5])).toBe(false); // single column never "differs"
  });
});
