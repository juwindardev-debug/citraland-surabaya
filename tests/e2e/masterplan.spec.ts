import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Interactive masterplan (U5)", () => {
  test("renders cluster + facility markers and a fallback list", async ({ page }) => {
    await page.goto("/master-plan");
    await expect(page.getByRole("heading", { name: /Master Plan/i })).toBeVisible();
    await expect(page.getByRole("group", { name: /Peta skematik kawasan/i })).toBeVisible();
    // fallback list always present
    await expect(page.getByRole("heading", { name: /Daftar Cluster/i })).toBeVisible();
    // facility markers exist (buttons labelled "Fasilitas …")
    await expect(page.getByRole("button", { name: /^Fasilitas .+ — / }).first()).toBeVisible();
  });

  test("selecting a facility marker opens a preview with a detail link", async ({ page }) => {
    await page.goto("/master-plan");
    await page.getByRole("button", { name: /^Fasilitas .+ — / }).first().click();
    await expect(page.getByRole("link", { name: /Lihat Fasilitas/i })).toBeVisible();
  });

  test("filtering to facilities hides cluster markers", async ({ page }) => {
    await page.goto("/master-plan");
    await page.getByRole("button", { name: "Fasilitas", exact: true }).click();
    // cluster markers are cluster buttons labelled "<name> — <status>"; after filtering they're gone
    await expect(page.getByRole("button", { name: /Aria Residence —/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Fasilitas .+ — / }).first()).toBeVisible();
  });

  test("masterplan has no serious a11y violations", async ({ page }) => {
    await page.goto("/master-plan");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => v.id).join(",")).toEqual([]);
  });
});
