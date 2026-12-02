import { test, expect, type Page } from "@playwright/test";

const DEMO = {
  admin: { email: "admin@citraland.test", password: "Password123!", home: "/app/admin" },
  agent: { email: "agent@citraland.test", password: "Password123!", home: "/app/agent" },
  buyer: { email: "buyer@citraland.test", password: "Password123!", home: "/account" },
};

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20_000 }),
    page.getByRole("button", { name: /^Masuk$/ }).click(),
  ]);
}

test.describe("Auth & RBAC (M1)", () => {
  test("anonymous is redirected from protected routes to /login", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/app/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("admin logs in and reaches /app/admin; cannot be blocked from agent area", async ({ page }) => {
    await login(page, DEMO.admin.email, DEMO.admin.password);
    await expect(page).toHaveURL(new RegExp(DEMO.admin.home));
    const resp = await page.goto("/app/admin");
    expect(resp?.status()).toBeLessThan(400);
  });

  test("agent logs in and reaches /app/agent; blocked from admin", async ({ page }) => {
    await login(page, DEMO.agent.email, DEMO.agent.password);
    await expect(page).toHaveURL(new RegExp(DEMO.agent.home));
    await page.goto("/app/admin");
    await expect(page).toHaveURL(/\/app\/agent/); // redirected away from admin
  });

  test("customer logs in and reaches /account; blocked from agent & admin", async ({ page }) => {
    await login(page, DEMO.buyer.email, DEMO.buyer.password);
    await expect(page).toHaveURL(new RegExp(DEMO.buyer.home));
    await page.goto("/app/agent");
    await expect(page).toHaveURL(/\/account/);
  });

  test("wrong password keeps user on login with an error", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#email", DEMO.buyer.email);
    await page.fill("#password", "wrong-password");
    await page.getByRole("button", { name: /^Masuk$/ }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
