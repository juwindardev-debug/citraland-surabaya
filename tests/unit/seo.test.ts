import { afterEach, describe, expect, it, vi } from "vitest";

async function getSiteUrl(siteUrl?: string, authUrl?: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", siteUrl);
  vi.stubEnv("AUTH_URL", authUrl);
  return (await import("@/lib/seo")).SITE_URL;
}

afterEach(() => vi.unstubAllEnvs());

describe("SEO site URL", () => {
  it("prefers the explicit site origin and normalizes the configured URL", async () => {
    const siteUrl = await getSiteUrl(" https://site.example/path?source=test#section ", "https://auth.example");
    expect(siteUrl).toBe("https://site.example");
  });

  it.each(["", "not a URL", "https://[invalid]", "ftp://example.test", "https://user@example.test"])(
    "ignores an unusable public override (%s)",
    async (invalidUrl) => {
      expect(await getSiteUrl(invalidUrl, "https://auth.example/")).toBe("https://auth.example");
    },
  );

  it.each([undefined, "   ", "missing-scheme.example"])(
    "keeps metadata URL construction safe without a valid override (%s)",
    async (authUrl) => {
      const siteUrl = await getSiteUrl(undefined, authUrl);
      expect(new URL(siteUrl).hostname).toBe("citraland-surabaya.netlify.app");
    },
  );
});
