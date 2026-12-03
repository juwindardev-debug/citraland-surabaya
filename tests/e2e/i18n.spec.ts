import { test, expect } from "@playwright/test";

test.describe("i18n & theme (M7)", () => {
  test("default locale is Indonesian (html lang=id)", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.getByText(/Empat pilar kawasan/i)).toBeVisible();
  });

  test("switching locale to EN changes html lang and text", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/");
    // set locale cookie then reload
    await context.addCookies([{ name: "locale", value: "en", url: "http://localhost:3000" }]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText(/Four pillars of the township/i)).toBeVisible();
  });

  test("theme toggle switches to dark class", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Mode gelap|Mode terang|Light mode|Dark mode/i }).first().click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
