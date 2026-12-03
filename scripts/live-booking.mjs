/**
 * Live purchase/booking proof: log in as buyer? No — booking is guest-capable. This script
 * books a site visit on the deployed site (exercises Netlify → Neon write path) then reports.
 *   BASE_URL=https://... node scripts/live-booking.mjs
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  await page.goto(`${BASE}/book`, { waitUntil: "networkidle" });
  const slot = page.locator("button", { hasText: /Sisa \d+ slot|slots left/ }).first();
  if (!(await slot.count())) throw new Error("no available slots");
  await slot.click();
  await page.fill("#name", "Live Booking");
  await page.fill("#phone", "081300007777");
  await page.fill("#email", `live-${Date.now()}@example.test`);
  await page.fill("#city", "Surabaya");
  await page.getByRole("button", { name: /Konfirmasi Kunjungan|Confirm Visit/i }).click();
  await page.waitForURL(/\/booking\/[a-f0-9]+/, { timeout: 30000 });
  const ok = await page.getByText(/Referensi LD-/i).isVisible();
  console.log("LIVE BOOKING:", ok ? "OK — booking created on deployed site" : "FAIL");
  console.log("manage url:", page.url());
} catch (e) {
  console.error("LIVE BOOKING FAILED:", e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
