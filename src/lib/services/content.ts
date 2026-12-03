/**
 * Facilities + content read services (server-only). Public reads only.
 */
import { and, asc, desc, eq, isNotNull, sql } from "drizzle-orm";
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

  return { ...f, clusterCount: related.length, clusters: related };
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
