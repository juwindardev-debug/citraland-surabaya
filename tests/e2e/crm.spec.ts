import { test, expect, type Page } from "@playwright/test";

const AGENT = { email: "agent@citraland.test", password: "Password123!" };
const ADMIN = { email: "admin@citraland.test", password: "Password123!" };

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 }),
    page.getByRole("button", { name: /^Masuk$/ }).click(),
  ]);
}

test.describe("CRM & Analytics (M5)", () => {
  test("agent sees pipeline and can open a lead detail", async ({ page }) => {
    await login(page, AGENT.email, AGENT.password);
    await expect(page).toHaveURL(/\/app\/agent/);
    await expect(page.getByRole("heading", { name: /Prospek Saya/i })).toBeVisible();
    const firstLead = page.locator('a[href^="/app/agent/leads/"]').first();
    if (await firstLead.count()) {
      await firstLead.click();
      await page.waitForURL(/\/app\/agent\/leads\/[0-9a-f-]+/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByText(/Riwayat/i).first()).toBeVisible();
    }
  });

  test("agent schedule day view loads", async ({ page }) => {
    await login(page, AGENT.email, AGENT.password);
    await page.goto("/app/agent/schedule");
    await expect(page.getByRole("heading", { name: /Jadwal Kunjungan/i })).toBeVisible();
  });

  test("admin analytics dashboard loads with funnel + charts", async ({ page }) => {
    await login(page, ADMIN.email, ADMIN.password);
    await expect(page).toHaveURL(/\/app\/admin/);
    await expect(page.getByRole("heading", { name: /Dashboard Admin/i })).toBeVisible();
    await expect(page.getByText(/Lead → Visit/i)).toBeVisible();
    await expect(page.getByText(/Performa Agent/i)).toBeVisible();
  });

  test("admin leads monitor + assign UI present", async ({ page }) => {
    await login(page, ADMIN.email, ADMIN.password);
    await page.goto("/app/admin/leads");
    await expect(page.getByRole("heading", { name: /Kelola Prospek/i })).toBeVisible();
  });
});
