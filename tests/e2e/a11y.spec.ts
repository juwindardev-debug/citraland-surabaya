import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AGENT = { email: "agent@citraland.test", password: "Password123!" };
const ADMIN = { email: "admin@citraland.test", password: "Password123!" };

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 }),
    page.getByRole("button", { name: /^(Masuk|Sign in)$/ }).click(),
  ]);
}

async function assertNoSerious(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(serious, `${label}: ` + serious.map((v) => `${v.id}`).join(",")).toEqual([]);
}

test.describe("A11y sweep (M8)", () => {
  test("public pages: no serious a11y violations", async ({ page }) => {
    test.setTimeout(120_000); // 11 pages × axe scan; the richer home page needs more time
    for (const p of ["/", "/clusters", "/master-plan", "/facilities", "/location", "/insights", "/faq", "/book", "/compare", "/login", "/register"]) {
      await page.goto(p);
      await assertNoSerious(page, p);
    }
  });

  test("cluster + type detail: no serious a11y violations", async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/clusters");
    await page.locator('a[href^="/clusters/"]').first().click();
    await page.waitForURL(/\/clusters\/[^/]+$/);
    await assertNoSerious(page, "cluster detail");
    const typeLink = page.locator('a[href^="/types/"]').first();
    if (await typeLink.count()) {
      await typeLink.click();
      await page.waitForURL(/\/types\/[^/]+$/);
      await assertNoSerious(page, "type detail");
    }
  });

  test("agent + admin dashboards: no serious a11y violations", async ({ page }) => {
    test.setTimeout(120_000);
    await login(page, AGENT.email, AGENT.password);
    await page.goto("/app/agent");
    await assertNoSerious(page, "/app/agent");
    await page.goto("/app/agent/schedule");
    await assertNoSerious(page, "/app/agent/schedule");

    // admin
    await page.context().clearCookies();
    await login(page, ADMIN.email, ADMIN.password);
    await page.goto("/app/admin");
    await assertNoSerious(page, "/app/admin");
    await page.goto("/app/admin/leads");
    await assertNoSerious(page, "/app/admin/leads");
  });
});
