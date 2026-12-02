/**
 * Favorites service (server-only). A favorite targets exactly one cluster OR one house type
 * (DB XOR constraint). Per-user uniqueness via partial unique indexes.
 */
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { clusters, favorites, houseTypes } from "@/lib/db/schema";

export async function isClusterFavorited(userId: string, clusterId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.clusterId, clusterId)))
    .limit(1);
  return !!row;
}

export async function isHouseTypeFavorited(userId: string, houseTypeId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.houseTypeId, houseTypeId)))
    .limit(1);
  return !!row;
}

/** Toggle a cluster favorite. Returns the new state. */
export async function toggleClusterFavorite(userId: string, clusterId: string): Promise<boolean> {
  const [existing] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.clusterId, clusterId)))
    .limit(1);
  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
    return false;
  }
  await db.insert(favorites).values({ userId, clusterId });
  return true;
}

/** Toggle a house-type favorite. Returns the new state. */
export async function toggleHouseTypeFavorite(userId: string, houseTypeId: string): Promise<boolean> {
  const [existing] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.houseTypeId, houseTypeId)))
    .limit(1);
  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
    return false;
  }
  await db.insert(favorites).values({ userId, houseTypeId });
  return true;
}

export interface FavoritesView {
  clusters: { id: string; slug: string; name: string; priceFromIdr: number; heroImageUrl: string | null; status: string }[];
  houseTypes: { id: string; slug: string; name: string; clusterSlug: string; priceFromIdr: number; bedrooms: number; imageUrl: string | null }[];
}

export async function listFavorites(userId: string): Promise<FavoritesView> {
  const clusterFavs = await db
    .select({
      id: clusters.id,
      slug: clusters.slug,
      name: clusters.name,
      priceFromIdr: clusters.priceFromIdr,
      heroImageUrl: clusters.heroImageUrl,
      status: clusters.status,
    })
    .from(favorites)
    .innerJoin(clusters, eq(clusters.id, favorites.clusterId))
    .where(eq(favorites.userId, userId))
    .orderBy(desc(favorites.createdAt));

  const typeFavs = await db
    .select({
      id: houseTypes.id,
      slug: houseTypes.slug,
      name: houseTypes.name,
      priceFromIdr: houseTypes.priceFromIdr,
      bedrooms: houseTypes.bedrooms,
      imageUrl: houseTypes.floorPlanUrl,
      clusterSlug: clusters.slug,
    })
    .from(favorites)
    .innerJoin(houseTypes, eq(houseTypes.id, favorites.houseTypeId))
    .innerJoin(clusters, eq(clusters.id, houseTypes.clusterId))
    .where(eq(favorites.userId, userId))
    .orderBy(desc(favorites.createdAt));

  return { clusters: clusterFavs, houseTypes: typeFavs };
}
