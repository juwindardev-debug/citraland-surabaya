import { describe, it, expect, vi, afterEach } from "vitest";

// Reproduces the failed preview: DATABASE_URL pasted into the dashboard as a full
// `.env` assignment instead of a bare connection string. Previously the postgres
// driver threw "Invalid URL" while Next.js imported /sitemap.xml, failing the build.
const PASTED =
  'DATABASE_URL="postgresql://user:pass@127.0.0.1:1/db?connect_timeout=2"';

describe("sitemap import resilience", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it(
    "imports the sitemap module without throwing when DATABASE_URL is a pasted assignment",
    async () => {
      vi.stubEnv("DATABASE_URL", PASTED);
      vi.resetModules();
      await expect(import("@/app/sitemap")).resolves.toBeDefined();
    },
    20000,
  );

  it("still emits static routes when the database is unreachable", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@127.0.0.1:1/db?connect_timeout=2");
    vi.resetModules();
    const mod = await import("@/app/sitemap");
    const routes = await mod.default();
    expect(Array.isArray(routes)).toBe(true);
    const urls = routes.map((r) => r.url);
    expect(urls.some((u) => u.endsWith("/clusters"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/facilities"))).toBe(true);

    // Close the pool if one was opened, so the test process can exit cleanly.
    try {
      const { client } = await import("@/lib/db");
      await client.end({ timeout: 1 });
    } catch {
      /* pool may never have been created */
    }
  }, 20000);
});
