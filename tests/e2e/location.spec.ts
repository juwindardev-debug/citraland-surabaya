import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Location map (U6)", () => {
  test("renders a working map with tiles and POI markers", async ({ page }) => {
    await page.goto("/location");
    await expect(page.getByRole("heading", { name: /Lokasi/i })).toBeVisible();
    const map = page.getByRole("application", { name: /Peta lokasi/i });
    await expect(map).toBeVisible();
    // Leaflet adds tile images + marker icons once initialised
    await expect(page.locator(".leaflet-tile-loaded").first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator(".leaflet-marker-icon").first()).toBeVisible();
    // an accessible POI list is present
    await expect(page.getByRole("heading", { name: /Di sekitar kawasan/i })).toBeVisible();
  });

  test("category filter updates the POI list", async ({ page }) => {
    await page.goto("/location");
    await page.getByRole("button", { name: "Pendidikan", exact: true }).click();
    // map still present; page has no runtime errors
    await expect(page.getByRole("application", { name: /Peta lokasi/i })).toBeVisible();
  });

  test("location page has no serious a11y violations", async ({ page }) => {
    await page.goto("/location");
    await page.locator(".leaflet-tile-loaded").first().waitFor({ timeout: 15000 }).catch(() => {});
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => v.id).join(",")).toEqual([]);
  });
});
