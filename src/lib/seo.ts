/**
 * Public site URL + shared SEO helpers. Used by metadata, sitemap and robots.
 * Falls back to the production URL when no valid HTTP(S) override is configured.
 */
export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.AUTH_URL);

function resolveSiteUrl(...candidates: (string | undefined)[]): string {
  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (!value || !/^https?:\/\//i.test(value)) continue;

    try {
      const parsed = new URL(value);
      if (!parsed.username && !parsed.password) return parsed.origin;
    } catch {
      continue;
    }
  }

  return "https://citraland-surabaya.netlify.app";
}

export const SITE_NAME = "CitraLand Surabaya";

/**
 * Whether search engines may index the site. This is an independent portfolio concept,
 * so indexing is OFF by default (noindex) but can be enabled with NEXT_PUBLIC_ALLOW_INDEX=true.
 */
export const ALLOW_INDEX = process.env.NEXT_PUBLIC_ALLOW_INDEX === "true";

export const DEFAULT_DESCRIPTION =
  "A premium township digital experience — master plan, clusters, house types, facilities, location and site visits. Independent concept redesign (unofficial portfolio project).";
