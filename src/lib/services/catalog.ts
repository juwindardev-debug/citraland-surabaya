/**
 * Public catalog read service (server-only). No mutations here.
 */
import { and, asc, desc, eq, ilike, inArray, lte, gte, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { qref } from "@/lib/db/sql-helpers";
import { clusters, houseTypes, houseTypeImages, facilities, clusterFacilities } from "@/lib/db/schema";
import { pageCount, type ClusterParams } from "@/lib/domain/catalog";

export interface ClusterCard {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  status: string;
  heroImageUrl: string | null;
  priceFromIdr: number;
  locationNote: string | null;
  typeCount: number;
  mapX: number | null;
  mapY: number | null;
}

export interface ClusterListResult {
  items: ClusterCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function listClusters(params: ClusterParams): Promise<ClusterListResult> {
  const conditions = [eq(clusters.isPublished, true)];
  if (params.q) conditions.push(ilike(clusters.name, `%${params.q}%`));
  if (params.status) conditions.push(eq(clusters.status, params.status));
  if (params.minPriceIdr != null) conditions.push(gte(clusters.priceFromIdr, params.minPriceIdr));
  if (params.maxPriceIdr != null) conditions.push(lte(clusters.priceFromIdr, params.maxPriceIdr));
  const where = and(...conditions);

  const orderBy = (() => {
    switch (params.sort) {
      case "price-asc":
        return asc(clusters.priceFromIdr);
      case "price-desc":
        return desc(clusters.priceFromIdr);
      case "name":
        return asc(clusters.name);
      default:
        return asc(clusters.sortOrder);
    }
  })();

  const rows = await db
    .select({
      id: clusters.id,
      slug: clusters.slug,
      name: clusters.name,
      tagline: clusters.tagline,
      status: clusters.status,
      heroImageUrl: clusters.heroImageUrl,
      priceFromIdr: clusters.priceFromIdr,
      locationNote: clusters.locationNote,
      mapX: clusters.mapX,
      mapY: clusters.mapY,
      // NOTE: qualify the outer column as `"clusters"."id"` — a bare `"id"` inside a
      // correlated subquery resolves to the inner table (house_types.id), yielding 0.
      typeCount: sql<number>`(select count(*) from ${houseTypes} where ${houseTypes.clusterId} = ${qref(clusters.id)} and ${houseTypes.isActive} = true)::int`,
    })
    .from(clusters)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset((params.page - 1) * params.pageSize);

  const [countRow] = await db.select({ n: sql<number>`count(*)::int` }).from(clusters).where(where);
  const total = countRow?.n ?? 0;

  return {
    items: rows.map((r) => ({
      ...r,
      mapX: r.mapX != null ? Number(r.mapX) : null,
      mapY: r.mapY != null ? Number(r.mapY) : null,
    })),
    total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages: pageCount(total, params.pageSize),
  };
}

/** All published clusters (for the master-plan map). */
export async function listMasterPlanClusters(): Promise<ClusterCard[]> {
  const rows = await listClusters({ q: "", status: null, minPriceIdr: null, maxPriceIdr: null, sort: "name", page: 1, pageSize: 200 });
  return rows.items;
}

export interface HouseTypeCard {
  id: string;
  slug: string;
  name: string;
  clusterId: string;
  clusterSlug: string;
  clusterName: string;
  bedrooms: number;
  bathrooms: number;
  landAreaM2: number;
  buildAreaM2: number;
  floors: number;
  priceFromIdr: number;
  imageUrl: string | null;
  facilityCount?: number;
}

export interface ClusterDetail {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  status: string;
  locationNote: string | null;
  heroImageUrl: string | null;
  priceFromIdr: number;
  mapX: number | null;
  mapY: number | null;
  types: HouseTypeCard[];
  nearbyFacilities: { id: string; name: string; category: string; icon: string | null; distanceNote: string | null }[];
  gallery: { id: string; url: string; alt: string | null }[];
}

/** Map houseTypeId → its primary (lowest-position) gallery image URL. */
async function primaryImageMap(houseTypeIds: string[]): Promise<Map<string, string>> {
  if (houseTypeIds.length === 0) return new Map();
  const rows = await db
    .select({ houseTypeId: houseTypeImages.houseTypeId, url: houseTypeImages.url, position: houseTypeImages.position })
    .from(houseTypeImages)
    .where(inArray(houseTypeImages.houseTypeId, houseTypeIds))
    .orderBy(asc(houseTypeImages.position));
  const map = new Map<string, string>();
  for (const r of rows) if (!map.has(r.houseTypeId)) map.set(r.houseTypeId, r.url);
  return map;
}

export async function getClusterBySlug(slug: string): Promise<ClusterDetail | null> {
  const [c] = await db.select().from(clusters).where(eq(clusters.slug, slug)).limit(1);
  if (!c || !c.isPublished) return null;

  const types = await db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      bedrooms: houseTypes.bedrooms,
      bathrooms: houseTypes.bathrooms,
      landAreaM2: houseTypes.landAreaM2,
      buildAreaM2: houseTypes.buildAreaM2,
      floors: houseTypes.floors,
      priceFromIdr: houseTypes.priceFromIdr,
      floorPlanUrl: houseTypes.floorPlanUrl,
    })
    .from(houseTypes)
    .where(and(eq(houseTypes.clusterId, c.id), eq(houseTypes.isActive, true)))
    .orderBy(asc(houseTypes.priceFromIdr));

  const imgMap = await primaryImageMap(types.map((t) => t.id));

  const nearby = await db
    .select({
      id: facilities.id,
      name: facilities.name,
      category: facilities.category,
      icon: facilities.icon,
      distanceNote: clusterFacilities.distanceNote,
    })
    .from(clusterFacilities)
    .innerJoin(facilities, eq(facilities.id, clusterFacilities.facilityId))
    .where(eq(clusterFacilities.clusterId, c.id));

  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    description: c.description,
    status: c.status,
    locationNote: c.locationNote,
    heroImageUrl: c.heroImageUrl,
    priceFromIdr: c.priceFromIdr,
    mapX: c.mapX != null ? Number(c.mapX) : null,
    mapY: c.mapY != null ? Number(c.mapY) : null,
    types: types.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      clusterId: c.id,
      clusterSlug: c.slug,
      clusterName: c.name,
      bedrooms: t.bedrooms,
      bathrooms: t.bathrooms,
      landAreaM2: t.landAreaM2,
      buildAreaM2: t.buildAreaM2,
      floors: t.floors,
      priceFromIdr: t.priceFromIdr,
      imageUrl: imgMap.get(t.id) ?? null,
    })),
    nearbyFacilities: nearby,
    // Cluster gallery — hero + one representative photo per house type (all illustrative/demo).
    gallery: [
      ...(c.heroImageUrl ? [{ id: "hero", url: c.heroImageUrl, alt: `${c.name} (demo)` }] : []),
      ...types
        .filter((t) => imgMap.has(t.id))
        .map((t) => ({ id: t.id, url: imgMap.get(t.id)!, alt: `${t.name} (demo)` })),
    ],
  };
}

export interface HouseTypeDetail extends HouseTypeCard {
  description: string | null;
  floorPlanUrl: string | null;
  images: { id: string; url: string; alt: string | null }[];
}

export async function getHouseTypeBySlug(slug: string): Promise<HouseTypeDetail | null> {
  // house type slug is unique per cluster; resolve via a join and take the first active match.
  const rows = await db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      description: houseTypes.description,
      bedrooms: houseTypes.bedrooms,
      bathrooms: houseTypes.bathrooms,
      landAreaM2: houseTypes.landAreaM2,
      buildAreaM2: houseTypes.buildAreaM2,
      floors: houseTypes.floors,
      priceFromIdr: houseTypes.priceFromIdr,
      floorPlanUrl: houseTypes.floorPlanUrl,
      clusterId: clusters.id,
      clusterSlug: clusters.slug,
      clusterName: clusters.name,
    })
    .from(houseTypes)
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .where(and(eq(houseTypes.slug, slug), eq(houseTypes.isActive, true), eq(clusters.isPublished, true)))
    .limit(1);
  const t = rows[0];
  if (!t) return null;

  const images = await db
    .select({ id: houseTypeImages.id, url: houseTypeImages.url, alt: houseTypeImages.alt })
    .from(houseTypeImages)
    .where(eq(houseTypeImages.houseTypeId, t.id))
    .orderBy(asc(houseTypeImages.position));

  return {
    ...t,
    imageUrl: images[0]?.url ?? null,
    images,
  };
}

export async function getHouseTypesByIds(ids: string[]): Promise<HouseTypeCard[]> {
  if (ids.length === 0) return [];
  const rows = await db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      bedrooms: houseTypes.bedrooms,
      bathrooms: houseTypes.bathrooms,
      landAreaM2: houseTypes.landAreaM2,
      buildAreaM2: houseTypes.buildAreaM2,
      floors: houseTypes.floors,
      priceFromIdr: houseTypes.priceFromIdr,
      floorPlanUrl: houseTypes.floorPlanUrl,
      clusterId: clusters.id,
      clusterSlug: clusters.slug,
      clusterName: clusters.name,
    })
    .from(houseTypes)
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .where(inArray(houseTypes.id, ids));

  // preserve requested order
  const map = new Map(rows.map((r) => [r.id, r]));
  const ordered = ids
    .map((id) => map.get(id))
    .filter((r): r is (typeof rows)[number] => !!r);
  const imgMap = await primaryImageMap(ordered.map((t) => t.id));
  const facCount = await facilityCountByCluster([...new Set(ordered.map((t) => t.clusterId))]);
  return ordered.map((t) => ({ ...t, imageUrl: imgMap.get(t.id) ?? null, facilityCount: facCount.get(t.clusterId) ?? 0 }));
}

/** Count of facilities linked to each cluster (for comparison / summary). */
async function facilityCountByCluster(clusterIds: string[]): Promise<Map<string, number>> {
  if (clusterIds.length === 0) return new Map();
  const rows = await db
    .select({ clusterId: clusterFacilities.clusterId, count: sql<number>`count(*)::int` })
    .from(clusterFacilities)
    .where(inArray(clusterFacilities.clusterId, clusterIds))
    .groupBy(clusterFacilities.clusterId);
  return new Map(rows.map((r) => [r.clusterId, Number(r.count)]));
}

/** All active, published house-type slugs (for the sitemap). */
export async function listAllHouseTypeSlugs(): Promise<{ slug: string }[]> {
  return db
    .select({ slug: houseTypes.slug })
    .from(houseTypes)
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .where(and(eq(houseTypes.isActive, true), eq(clusters.isPublished, true)));
}

/** Other active house types in the same cluster (excludes the current one). */
export async function getRelatedHouseTypes(clusterId: string, excludeTypeId: string, limit = 3): Promise<HouseTypeCard[]> {  const rows = await db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      bedrooms: houseTypes.bedrooms,
      bathrooms: houseTypes.bathrooms,
      landAreaM2: houseTypes.landAreaM2,
      buildAreaM2: houseTypes.buildAreaM2,
      floors: houseTypes.floors,
      priceFromIdr: houseTypes.priceFromIdr,
      clusterId: clusters.id,
      clusterSlug: clusters.slug,
      clusterName: clusters.name,
    })
    .from(houseTypes)
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .where(and(eq(houseTypes.clusterId, clusterId), eq(houseTypes.isActive, true), ne(houseTypes.id, excludeTypeId)))
    .orderBy(asc(houseTypes.priceFromIdr))
    .limit(limit);
  const imgMap = await primaryImageMap(rows.map((t) => t.id));
  return rows.map((t) => ({ ...t, imageUrl: imgMap.get(t.id) ?? null }));
}
