import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// U0 regression: the primary nav must be reachable on mobile via the hamburger sheet.
test.describe("Mobile navigation (U0)", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("hamburger opens the sheet and reaches every primary page", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Menu" });
    await expect(trigger).toBeVisible();

    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // all five primary destinations are present inside the sheet
    for (const label of ["Master Plan", "Cluster", "Fasilitas", "Lokasi", "Insights"]) {
      await expect(dialog.getByRole("link", { name: label })).toBeVisible();
    }

    // navigating from the sheet works and closes it
    await dialog.getByRole("link", { name: "Master Plan" }).click();
    await page.waitForURL(/\/master-plan$/);
    await expect(page.getByRole("heading", { name: /Master Plan/i })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("Escape closes the sheet", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("open mobile sheet has no serious a11y violations", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => `${v.id}`).join(",")).toEqual([]);
  });
});

test.describe("Desktop navigation (U0)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("desktop shows inline nav and hides the hamburger", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Cluster" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  });
});
