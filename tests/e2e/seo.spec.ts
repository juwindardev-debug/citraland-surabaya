import { test, expect } from "@playwright/test";

test.describe("SEO & performance infra (U10)", () => {
  test("robots.txt is served with a sitemap reference", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Sitemap:");
    // noindex portfolio default → disallow all
    expect(body.toLowerCase()).toContain("disallow: /");
  });

  test("sitemap.xml lists static + dynamic routes", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain("/clusters</loc>");
    expect(xml).toContain("/clusters/aria-residence</loc>");
    expect(xml).toContain("/insights/");
  });

  test("home has canonical, OpenGraph, and optimized (next/image) assets", async ({ page }) => {
    await page.goto("/");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBeTruthy();
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
    // images are served through the Next image optimizer
    const optimized = await page.locator('img[src*="/_next/image"]').count();
    expect(optimized).toBeGreaterThan(0);
  });
});
