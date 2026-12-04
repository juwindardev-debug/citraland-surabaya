/**
 * Public site URL + shared SEO helpers. Used by metadata, sitemap and robots.
 * Falls back to the production URL when env is not set (e.g. at build time).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.AUTH_URL ??
  "https://citraland-surabaya.netlify.app"
).replace(/\/$/, "");

export const SITE_NAME = "CitraLand Surabaya";

/**
 * Whether search engines may index the site. This is an independent portfolio concept,
 * so indexing is OFF by default (noindex) but can be enabled with NEXT_PUBLIC_ALLOW_INDEX=true.
 */
export const ALLOW_INDEX = process.env.NEXT_PUBLIC_ALLOW_INDEX === "true";

export const DEFAULT_DESCRIPTION =
  "A premium township digital experience — master plan, clusters, house types, facilities, location and site visits. Independent concept redesign (unofficial portfolio project).";
