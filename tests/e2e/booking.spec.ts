import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Booking (M4)", () => {
  test("guest can book a visit and lands on manage page", async ({ page }) => {
    await page.goto("/book");
    await expect(page.getByRole("heading", { name: /Book a Site Visit/i })).toBeVisible();

    // pick first available slot (buttons with text 'Sisa')
    const slot = page.locator("button", { hasText: /Sisa \d+ slot/ }).first();
    if (!(await slot.count())) test.skip(true, "no available slots");
    await slot.click();

    await page.fill("#name", "E2E Guest");
    await page.fill("#phone", "081300001111");
    await page.fill("#email", `e2e-${Date.now()}@example.test`);
    await page.fill("#city", "Surabaya");
    await page.getByRole("button", { name: /Konfirmasi Kunjungan/i }).click();

    // redirects to /booking/<token>
    await page.waitForURL(/\/booking\/[a-f0-9]+/, { timeout: 20000 });
    await expect(page.getByRole("heading", { name: /Referensi LD-/i })).toBeVisible();
  });

  test("book page has no serious a11y violations", async ({ page }) => {
    await page.goto("/book");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious, serious.map((v) => v.id).join(",")).toEqual([]);
  });
});
