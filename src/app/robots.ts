import type { MetadataRoute } from "next";
import { SITE_URL, ALLOW_INDEX } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!ALLOW_INDEX) {
    // Independent portfolio concept — keep out of search indexes, but allow crawling.
    return { rules: [{ userAgent: "*", disallow: "/" }], sitemap: `${SITE_URL}/sitemap.xml` };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app/", "/account/", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
