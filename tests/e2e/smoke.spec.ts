import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * M0 smoke: app boots, foundation page renders, disclaimer present, security headers,
 * and no serious/critical a11y violations on the base page.
 */
test.describe("M0 foundation smoke", () => {
  test("home renders with disclaimer and no serious a11y issues", async ({ page }) => {
    const resp = await page.goto("/");
    expect(resp?.status()).toBeLessThan(400);

    await expect(page.getByRole("heading", { name: /CitraLand Surabaya/i })).toBeVisible();
    await expect(page.getByText(/Independent Concept Redesign/i)).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => `${v.id}: ${v.help}`).join("\n")).toEqual([]);
  });

  test("security headers present", async ({ page }) => {
    const resp = await page.goto("/");
    const headers = resp?.headers() ?? {};
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
  });
});
