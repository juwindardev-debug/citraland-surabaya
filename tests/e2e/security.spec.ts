import { test, expect } from "@playwright/test";

test.describe("Security (M8)", () => {
  test("security headers present on multiple routes", async ({ page }) => {
    for (const p of ["/", "/clusters", "/login", "/book"]) {
      const resp = await page.goto(p);
      const h = resp?.headers() ?? {};
      expect(h["x-frame-options"], `${p} x-frame-options`).toBe("DENY");
      expect(h["x-content-type-options"], `${p} nosniff`).toBe("nosniff");
      expect(h["referrer-policy"], `${p} referrer`).toBe("strict-origin-when-cross-origin");
      expect(h["permissions-policy"], `${p} permissions`).toBeTruthy();
      expect(h["cross-origin-opener-policy"], `${p} coop`).toBe("same-origin");
      expect(h["cross-origin-resource-policy"], `${p} corp`).toBe("same-origin");
    }
  });

  test("CSP present with expected directives", async ({ page }) => {
    const resp = await page.goto("/");
    const csp = resp?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  test("unauthenticated app routes redirect to login (RBAC gate)", async ({ page }) => {
    for (const p of ["/account", "/app/agent", "/app/admin"]) {
      await page.goto(p);
      await expect(page).toHaveURL(/\/login/);
    }
  });

  test("agent cannot reach admin dashboard (role gate)", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#email", "agent@citraland.test");
    await page.fill("#password", "Password123!");
    await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login")), page.getByRole("button", { name: /^(Masuk|Sign in)$/ }).click()]);
    await page.goto("/app/admin");
    await expect(page).toHaveURL(/\/app\/agent/);
  });
});
