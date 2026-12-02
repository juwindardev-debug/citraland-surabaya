/**
 * Catalog query helpers (pure, testable, no DB).
 * Parses/validates URL search params for the clusters catalogue and maps sort keys.
 */

export const CLUSTER_STATUSES = ["available", "coming_soon", "sold_out"] as const;
export type ClusterStatus = (typeof CLUSTER_STATUSES)[number];

export const CATALOG_SORTS = ["newest", "price-asc", "price-desc", "name"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export const PAGE_SIZE = 9;

export function isClusterStatus(v: unknown): v is ClusterStatus {
  return typeof v === "string" && (CLUSTER_STATUSES as readonly string[]).includes(v);
}
export function isCatalogSort(v: unknown): v is CatalogSort {
  return typeof v === "string" && (CATALOG_SORTS as readonly string[]).includes(v);
}

export interface ClusterParams {
  q: string;
  status: ClusterStatus | null;
  minPriceIdr: number | null;
  maxPriceIdr: number | null;
  sort: CatalogSort;
  page: number;
  pageSize: number;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
function toIntOrNull(v: string | undefined): number | null {
  if (v == null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

export function parseClusterParams(raw: RawParams): ClusterParams {
  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  const statusRaw = first(raw.status);
  const status = isClusterStatus(statusRaw) ? statusRaw : null;

  let minPriceIdr = toIntOrNull(first(raw.minPrice));
  let maxPriceIdr = toIntOrNull(first(raw.maxPrice));
  if (minPriceIdr != null && minPriceIdr < 0) minPriceIdr = 0;
  if (maxPriceIdr != null && maxPriceIdr < 0) maxPriceIdr = null;
  if (minPriceIdr != null && maxPriceIdr != null && minPriceIdr > maxPriceIdr) {
    [minPriceIdr, maxPriceIdr] = [maxPriceIdr, minPriceIdr];
  }

  const sortRaw = first(raw.sort);
  const sort: CatalogSort = isCatalogSort(sortRaw) ? sortRaw : "newest";
  const pageRaw = toIntOrNull(first(raw.page));
  const page = pageRaw != null && pageRaw > 0 ? pageRaw : 1;

  return { q, status, minPriceIdr, maxPriceIdr, sort, page, pageSize: PAGE_SIZE };
}

export function clusterParamsToQuery(p: Partial<ClusterParams>): string {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.status) sp.set("status", p.status);
  if (p.minPriceIdr != null) sp.set("minPrice", String(p.minPriceIdr));
  if (p.maxPriceIdr != null) sp.set("maxPrice", String(p.maxPriceIdr));
  if (p.sort && p.sort !== "newest") sp.set("sort", p.sort);
  if (p.page && p.page > 1) sp.set("page", String(p.page));
  return sp.toString();
}

export function pageCount(total: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
