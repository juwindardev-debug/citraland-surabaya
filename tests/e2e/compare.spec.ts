import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** Build a 2-type comparison using the real UI flow (visit a type, add to compare). */
async function buildComparison(page: Page): Promise<void> {
  await page.goto("/types/taman-45");
  await page.getByRole("button", { name: "Bandingkan" }).click();
  await page.waitForURL(/\/compare\?ids=/);
  const id1 = new URL(page.url()).searchParams.get("ids") ?? "";
  expect(id1.length).toBeGreaterThan(0);
  // Open the second type pre-seeded with the first id, then add it too.
  await page.goto(`/types/taman-36?ids=${encodeURIComponent(id1)}`);
  await page.getByRole("button", { name: "Bandingkan" }).click();
  await page.waitForURL(/ids=[^&]+,/); // two ids now
}

test.describe("Compare (U3)", () => {
  test("desktop: diff highlighting + remove controls", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await buildComparison(page);

    await expect(page.getByRole("heading", { name: /Bandingkan Tipe/i })).toBeVisible();
    // differing rows are flagged (taman-45 vs taman-36 differ in rooms/areas)
    await expect(page.getByLabel("berbeda").first()).toBeVisible();

    const removeBtns = page.getByRole("button", { name: /Hapus .* dari perbandingan/i });
    await expect(removeBtns).toHaveCount(2); // one per table column (mobile cards hidden on desktop)

    // removing one type updates the comparison
    await removeBtns.first().click();
    await page.waitForURL(/\/compare/);
    await expect(page.getByRole("button", { name: /Hapus .* dari perbandingan/i })).toHaveCount(1);
  });

  test("mobile: stacked comparison cards with remove", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await buildComparison(page);
    await expect(page.getByRole("heading", { name: /Bandingkan Tipe/i })).toBeVisible();
    // stacked card remove button visible on mobile
    await expect(page.getByRole("button", { name: /Hapus .* dari perbandingan/i }).first()).toBeVisible();
    // no horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("compare page has no serious a11y violations", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await buildComparison(page);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => v.id).join(",")).toEqual([]);
  });
});
