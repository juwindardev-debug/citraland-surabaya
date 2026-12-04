/**
 * Facilities + content read services (server-only). Public reads only.
 */
import { and, asc, desc, eq, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { qref } from "@/lib/db/sql-helpers";
import {
  facilities,
  clusterFacilities,
  clusters,
  articles,
  testimonials,
  faqs,
} from "@/lib/db/schema";

export interface FacilityCard {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  icon: string | null;
  imageUrl: string | null;
  clusterCount: number;
}

export async function listFacilities(): Promise<FacilityCard[]> {
  return db
    .select({
      id: facilities.id,
      slug: facilities.slug,
      name: facilities.name,
      category: facilities.category,
      description: facilities.description,
      icon: facilities.icon,
      imageUrl: facilities.imageUrl,
      clusterCount: sql<number>`(select count(*) from ${clusterFacilities} where ${clusterFacilities.facilityId} = ${qref(facilities.id)})::int`,
    })
    .from(facilities)
    .orderBy(asc(facilities.category), asc(facilities.name));
}

export interface FacilityDetail extends FacilityCard {
  highlights: string[] | null;
  gallery: { url: string; alt?: string }[] | null;
  mapX: number | null;
  mapY: number | null;
  clusters: { id: string; slug: string; name: string; distanceNote: string | null }[];
}

export async function getFacilityBySlug(slug: string): Promise<FacilityDetail | null> {
  const [f] = await db.select().from(facilities).where(eq(facilities.slug, slug)).limit(1);
  if (!f) return null;

  const related = await db
    .select({ id: clusters.id, slug: clusters.slug, name: clusters.name, distanceNote: clusterFacilities.distanceNote })
    .from(clusterFacilities)
    .innerJoin(clusters, eq(clusters.id, clusterFacilities.clusterId))
    .where(and(eq(clusterFacilities.facilityId, f.id), eq(clusters.isPublished, true)));

  return {
    id: f.id,
    slug: f.slug,
    name: f.name,
    category: f.category,
    description: f.description,
    icon: f.icon,
    imageUrl: f.imageUrl,
    highlights: f.highlights ?? null,
    gallery: f.gallery ?? null,
    mapX: f.mapX != null ? Number(f.mapX) : null,
    mapY: f.mapY != null ? Number(f.mapY) : null,
    clusterCount: related.length,
    clusters: related,
  };
}

/** Other facilities in the same category (for "related facilities"). */
export async function getRelatedFacilities(currentId: string, category: string, limit = 3): Promise<FacilityCard[]> {
  const rows = await db
    .select({
      id: facilities.id,
      slug: facilities.slug,
      name: facilities.name,
      category: facilities.category,
      description: facilities.description,
      icon: facilities.icon,
      imageUrl: facilities.imageUrl,
      clusterCount: sql<number>`(select count(*) from ${clusterFacilities} where ${clusterFacilities.facilityId} = ${qref(facilities.id)})::int`,
    })
    .from(facilities)
    .where(and(eq(facilities.category, category), ne(facilities.id, currentId)))
    .limit(limit);
  return rows;
}

/** Facilities with masterplan coordinates (for the interactive masterplan map). */
export async function listMasterplanFacilities(): Promise<
  { id: string; slug: string; name: string; category: string; icon: string | null; mapX: number; mapY: number }[]
> {
  const rows = await db
    .select({
      id: facilities.id,
      slug: facilities.slug,
      name: facilities.name,
      category: facilities.category,
      icon: facilities.icon,
      mapX: facilities.mapX,
      mapY: facilities.mapY,
    })
    .from(facilities)
    .where(isNotNull(facilities.mapX));
  return rows
    .filter((r) => r.mapX != null && r.mapY != null)
    .map((r) => ({ id: r.id, slug: r.slug, name: r.name, category: r.category, icon: r.icon, mapX: Number(r.mapX), mapY: Number(r.mapY) }));
}

/* --------------------------------- articles -------------------------------- */
export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  category: string;
  publishedAt: Date | null;
}

export async function listArticles(category?: "news" | "promo"): Promise<ArticleCard[]> {
  const conditions = [eq(articles.isPublished, true)];
  if (category) conditions.push(eq(articles.category, category));
  return db
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      coverUrl: articles.coverUrl,
      category: articles.category,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(and(...conditions))
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt));
}

export interface ArticleDetail extends ArticleCard {
  body: string | null;
}

export async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const [a] = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  if (!a || !a.isPublished) return null;
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    coverUrl: a.coverUrl,
    category: a.category,
    publishedAt: a.publishedAt,
    body: a.body,
  };
}

/** Related articles (same category, excluding current; falls back to latest). */
export async function getRelatedArticles(currentId: string, category: string, limit = 3): Promise<ArticleCard[]> {
  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      coverUrl: articles.coverUrl,
      category: articles.category,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(and(eq(articles.isPublished, true), ne(articles.id, currentId)))
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
    .limit(limit + 3);
  // Prefer same category first, then the rest.
  const same = rows.filter((r) => r.category === category);
  const others = rows.filter((r) => r.category !== category);
  return [...same, ...others].slice(0, limit);
}

/* ------------------------------ testimonials/faq --------------------------- */
export async function listTestimonials() {
  return db
    .select({
      id: testimonials.id,
      author: testimonials.author,
      role: testimonials.role,
      quote: testimonials.quote,
      avatarUrl: testimonials.avatarUrl,
      rating: testimonials.rating,
    })
    .from(testimonials)
    .where(eq(testimonials.isPublished, true))
    .orderBy(asc(testimonials.sortOrder));
}

export async function listFaqs() {
  return db
    .select({ id: faqs.id, question: faqs.question, answer: faqs.answer })
    .from(faqs)
    .where(eq(faqs.isPublished, true))
    .orderBy(asc(faqs.position));
}

/** Distinct facility categories (for grouping). */
export async function listFacilityCategories(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ category: facilities.category })
    .from(facilities)
    .where(isNotNull(facilities.category));
  return rows.map((r) => r.category);
}
