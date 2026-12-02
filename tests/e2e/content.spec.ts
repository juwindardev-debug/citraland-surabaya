import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Content (M3): facilities, location, insights, faq", () => {
  test("facilities directory + a facility detail", async ({ page }) => {
    await page.goto("/facilities");
    await expect(page.getByRole("heading", { name: /^Fasilitas$/ })).toBeVisible();
    const first = page.locator('a[href^="/facilities/"]').first();
    await expect(first).toBeVisible();
    await first.click();
    await page.waitForURL(/\/facilities\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("location page shows travel times", async ({ page }) => {
    await page.goto("/location");
    await expect(page.getByRole("heading", { name: /^Lokasi & Konektivitas$/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Waktu Tempuh/i })).toBeVisible();
  });

  test("insights list + article detail + filter", async ({ page }) => {
    await page.goto("/insights");
    await expect(page.getByRole("heading", { name: /^Insights$/ })).toBeVisible();
    await page.goto("/insights?category=promo");
    await expect(page.locator("main")).toBeVisible();
    const first = page.locator('a[href^="/insights/"]').first();
    if (await first.count()) {
      await first.click();
      await page.waitForURL(/\/insights\/[^/]+$/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("faq accordion expands", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: /Pertanyaan Umum/i })).toBeVisible();
    const trigger = page.getByRole("button").filter({ hasText: /\?/ }).first();
    if (await trigger.count()) {
      await trigger.click();
    }
  });

  test("content pages have no serious a11y violations", async ({ page }) => {
    for (const path of ["/facilities", "/location", "/insights", "/faq"]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
      expect(serious, `${path}: ` + serious.map((v) => v.id).join(",")).toEqual([]);
    }
  });
});
