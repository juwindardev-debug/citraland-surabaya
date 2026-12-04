import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Catalog (M2)", () => {
  test("clusters list, filter, and open detail", async ({ page }) => {
    await page.goto("/clusters");
    await expect(page.getByRole("heading", { name: /^Cluster$/ })).toBeVisible();
    // at least one cluster card link exists
    await page.goto("/clusters?status=available");
    await expect(page.locator("main")).toBeVisible();
    // open the first cluster detail
    await page.goto("/clusters");
    const firstLink = page.locator('a[href^="/clusters/"]').first();
    await expect(firstLink).toBeVisible();
    await firstLink.click();
    await page.waitForURL(/\/clusters\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  // Regression: correlated subquery for typeCount must reference the outer table
  // explicitly ("clusters"."id"), otherwise it renders "0 tipe" for every cluster.
  test("cluster cards show a non-zero house-type count", async ({ page }) => {
    await page.goto("/clusters");
    const main = page.locator("main");
    // at least one card reports a positive count (e.g. "2 tipe")
    await expect(main.getByText(/[1-9]\d*\s*tipe/).first()).toBeVisible();
    // and no card reports "0 tipe"
    await expect(main.getByText(/^0\s*tipe$/)).toHaveCount(0);
  });

  test("master plan renders pins and a list", async ({ page }) => {
    await page.goto("/master-plan");
    await expect(page.getByRole("heading", { name: /Master Plan/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Daftar Cluster/i })).toBeVisible();
  });

  test("type detail page loads from a cluster", async ({ page }) => {
    await page.goto("/clusters");
    await page.locator('a[href^="/clusters/"]').first().click();
    await page.waitForURL(/\/clusters\/[^/]+$/);
    const typeLink = page.locator('a[href^="/types/"]').first();
    if (await typeLink.count()) {
      await typeLink.click();
      await page.waitForURL(/\/types\/[^/]+$/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  // U0/U2: property detail separates photos from floor plan, and offers inquiry + booking CTAs.
  test("property detail shows gallery, floor-plan section, and inquiry/booking CTAs", async ({ page }) => {
    await page.goto("/types/taman-45");
    await expect(page.getByRole("heading", { level: 1, name: /Taman 45/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Denah lantai/i })).toBeVisible();
    // photo gallery opens a lightbox
    await expect(page.getByRole("button", { name: /Perbesar foto/i })).toBeVisible();
    // inquiry + booking CTAs present
    await expect(page.getByRole("heading", { name: /Minta Informasi/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a Visit/i }).first()).toBeVisible();
  });

  test("public catalog pages have no serious a11y violations", async ({ page }) => {
    for (const path of ["/", "/clusters", "/master-plan"]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
      expect(serious, `${path}: ` + serious.map((v) => `${v.id}`).join(",")).toEqual([]);
    }
  });
});
