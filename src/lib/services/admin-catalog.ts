/**
 * Admin catalog service (server-only). CRUD for clusters & house types. Admin-only
 * enforcement happens in the actions; these functions are pure data operations.
 * Slugs are unique (clusters global; house types per cluster).
 */
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { qref } from "@/lib/db/sql-helpers";
import { clusters, houseTypes } from "@/lib/db/schema";
import { slugify } from "@/lib/validators/catalog";

/* --------------------------------- clusters -------------------------------- */
export async function listAllClusters() {
  return db
    .select({
      id: clusters.id,
      slug: clusters.slug,
      name: clusters.name,
      status: clusters.status,
      priceFromIdr: clusters.priceFromIdr,
      isPublished: clusters.isPublished,
      typeCount: sql<number>`(select count(*) from ${houseTypes} where ${houseTypes.clusterId} = ${qref(clusters.id)})::int`,
    })
    .from(clusters)
    .orderBy(asc(clusters.sortOrder), asc(clusters.name));
}

export async function getClusterRow(id: string) {
  const [row] = await db.select().from(clusters).where(eq(clusters.id, id)).limit(1);
  return row ?? null;
}

export async function uniqueClusterSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "cluster";
  const rows = await db.select({ id: clusters.id, slug: clusters.slug }).from(clusters).where(sql`${clusters.slug} LIKE ${root + "%"}`);
  const taken = new Set(rows.filter((r) => r.id !== ignoreId).map((r) => r.slug));
  if (!taken.has(root)) return root;
  let i = 2;
  while (taken.has(`${root}-${i}`)) i += 1;
  return `${root}-${i}`;
}

export async function createCluster(values: Omit<typeof clusters.$inferInsert, "slug">) {
  const slug = await uniqueClusterSlug(slugify(values.name));
  const [row] = await db.insert(clusters).values({ ...values, slug }).returning({ id: clusters.id, slug: clusters.slug });
  return row;
}

export async function updateCluster(id: string, values: Partial<typeof clusters.$inferInsert>) {
  const [row] = await db
    .update(clusters)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(clusters.id, id))
    .returning({ id: clusters.id });
  return row ?? null;
}

export async function deleteCluster(id: string) {
  const [row] = await db.delete(clusters).where(eq(clusters.id, id)).returning({ id: clusters.id });
  return row ?? null;
}

/* ------------------------------- house types ------------------------------- */
export async function listAllHouseTypes() {
  return db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      clusterId: houseTypes.clusterId,
      clusterName: clusters.name,
      bedrooms: houseTypes.bedrooms,
      bathrooms: houseTypes.bathrooms,
      landAreaM2: houseTypes.landAreaM2,
      buildAreaM2: houseTypes.buildAreaM2,
      floors: houseTypes.floors,
      priceFromIdr: houseTypes.priceFromIdr,
      isActive: houseTypes.isActive,
    })
    .from(houseTypes)
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .orderBy(desc(houseTypes.createdAt));
}

export async function getHouseTypeRow(id: string) {
  const [row] = await db.select().from(houseTypes).where(eq(houseTypes.id, id)).limit(1);
  return row ?? null;
}

export async function uniqueHouseTypeSlug(clusterId: string, base: string, ignoreId?: string): Promise<string> {
  const root = base || "tipe";
  const rows = await db
    .select({ id: houseTypes.id, slug: houseTypes.slug })
    .from(houseTypes)
    .where(and(eq(houseTypes.clusterId, clusterId), sql`${houseTypes.slug} LIKE ${root + "%"}`));
  const taken = new Set(rows.filter((r) => r.id !== ignoreId).map((r) => r.slug));
  if (!taken.has(root)) return root;
  let i = 2;
  while (taken.has(`${root}-${i}`)) i += 1;
  return `${root}-${i}`;
}

export async function createHouseType(values: Omit<typeof houseTypes.$inferInsert, "slug">) {
  const slug = await uniqueHouseTypeSlug(values.clusterId, slugify(values.name));
  const [row] = await db.insert(houseTypes).values({ ...values, slug }).returning({ id: houseTypes.id, slug: houseTypes.slug });
  return row;
}

export async function updateHouseType(id: string, values: Partial<typeof houseTypes.$inferInsert>) {
  const [row] = await db
    .update(houseTypes)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(houseTypes.id, id))
    .returning({ id: houseTypes.id });
  return row ?? null;
}

export async function deleteHouseType(id: string) {
  const [row] = await db.delete(houseTypes).where(eq(houseTypes.id, id)).returning({ id: houseTypes.id });
  return row ?? null;
}
