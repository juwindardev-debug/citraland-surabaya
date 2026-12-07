/**
 * Public site URL + shared SEO helpers. Used by metadata, sitemap and robots.
 * Falls back to the production URL when env is not set (e.g. at build time).
 *
 * Builds must never crash because of a malformed override: a bad
 * `NEXT_PUBLIC_SITE_URL` / `AUTH_URL` (empty, `"undefined"`, a pasted
 * `.env` assignment, or a bare host) is ignored in favour of the next
 * valid candidate. This keeps `new URL(SITE_URL)` in the root layout safe
 * during Next.js page-data collection.
 */

export const DEFAULT_SITE_URL = "https://citraland-surabaya.netlify.app";

/** Strip a leading `KEY=` (pasted `.env` line) and surrounding quotes/space. */
function clean(raw: string | undefined | null): string {
  if (!raw) return "";
  let v = raw.trim();
  // Unwrap a pasted assignment such as `AUTH_URL=https://x` or `SITE_URL="https://x"`.
  const eq = v.indexOf("=");
  if (eq !== -1 && !v.slice(0, eq).includes("/")) {
    v = v.slice(eq + 1).trim();
  }
  v = v.replace(/^["']|["']$/g, "").trim();
  return v;
}

/**
 * Return `value` as a normalized absolute origin (no trailing slash) if it is a
 * valid http(s) URL, otherwise `null`.
 */
export function toValidOrigin(raw: string | undefined | null): string | null {
  const v = clean(raw);
  if (!v) return null;
  try {
    const url = new URL(v);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Resolve the first valid candidate, or the hard-coded production default. */
export function resolveSiteUrl(
  candidates: Array<string | undefined | null> = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.AUTH_URL,
  ],
): string {
  for (const candidate of candidates) {
    const origin = toValidOrigin(candidate);
    if (origin) return origin;
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = "CitraLand Surabaya";

/**
 * Whether search engines may index the site. This is an independent portfolio concept,
 * so indexing is OFF by default (noindex) but can be enabled with NEXT_PUBLIC_ALLOW_INDEX=true.
 */
export const ALLOW_INDEX = process.env.NEXT_PUBLIC_ALLOW_INDEX === "true";

export const DEFAULT_DESCRIPTION =
  "A premium township digital experience — master plan, clusters, house types, facilities, location and site visits. Independent concept redesign (unofficial portfolio project).";
