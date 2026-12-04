import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Premium landing (M6)", () => {
  test("landing renders hero, stats, pillars, and CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Empat pilar kawasan/i)).toBeVisible();
    await expect(page.getByText(/Cluster Pilihan/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a Visit/i }).first()).toBeVisible();
  });

  test("pillars are varied (image-led) and facilities show imagery", async ({ page }) => {
    await page.goto("/");
    // all four pillar headings render (Green/Clean/Modern/Connected)
    for (const name of ["Green", "Clean", "Modern", "Connected"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    }
    // stats carry an explicit demo label (honest data)
    await expect(page.getByText(/ilustrasi\/demo/i).first()).toBeVisible();
    // facilities section renders image-backed cards linking to facility detail
    await expect(page.locator('a[href^="/facilities/"] img').first()).toBeVisible();
  });

  test("count-up stats eventually show non-zero values", async ({ page }) => {
    await page.goto("/");
    // scroll stats into view to trigger the count-up
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(1800);
    const body = await page.locator("main").innerText();
    expect(body).toMatch(/2\.?500/); // 2500 Ha (id-ID grouping)
  });

  test("landing has no serious a11y violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => `${v.id}`).join(",")).toEqual([]);
  });
});
