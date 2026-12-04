import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { listMasterPlanClusters, listAllHouseTypeSlugs } from "@/lib/services/catalog";
import { listFacilities, listArticles } from "@/lib/services/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/clusters", "/master-plan", "/facilities", "/location", "/insights", "/faq", "/book", "/compare"].map(
    (p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }),
  );

  try {
    const [clusters, types, facilities, articles] = await Promise.all([
      listMasterPlanClusters(),
      listAllHouseTypeSlugs(),
      listFacilities(),
      listArticles(),
    ]);
    const clusterUrls = clusters.map((c) => ({ url: `${SITE_URL}/clusters/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }));
    const typeUrls = types.map((t) => ({ url: `${SITE_URL}/types/${t.slug}`, changeFrequency: "weekly" as const, priority: 0.6 }));
    const facilityUrls = facilities.map((f) => ({ url: `${SITE_URL}/facilities/${f.slug}`, changeFrequency: "monthly" as const, priority: 0.5 }));
    const articleUrls = articles.map((a) => ({ url: `${SITE_URL}/insights/${a.slug}`, changeFrequency: "monthly" as const, priority: 0.5 }));
    return [...staticRoutes, ...clusterUrls, ...typeUrls, ...facilityUrls, ...articleUrls];
  } catch {
    // If the DB is unavailable at build time, still emit the static routes.
    return staticRoutes;
  }
}
