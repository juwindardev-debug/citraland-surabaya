/**
 * Capture showcase screenshots from a running server (seeded DB).
 *   node scripts/screenshots.mjs               (default http://localhost:3000)
 *   BASE_URL=https://... node scripts/screenshots.mjs
 * Output: docs/screenshots/*.png
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const DEMO = {
  buyer: { email: "buyer@citraland.test", password: "Password123!" },
  agent: { email: "agent@citraland.test", password: "Password123!" },
  admin: { email: "admin@citraland.test", password: "Password123!" },
};

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 }),
    page.getByRole("button", { name: /^(Masuk|Sign in)$/ }).click(),
  ]);
}

async function shot(page, path, name, { wait = 1400, full = false } = {}) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log("captured", name);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// Landing — tall viewport for a full cinematic capture
const tallCtx = await browser.newContext({ viewport: { width: 1440, height: 2600 } });
const tall = await tallCtx.newPage();
await tall.goto(`${BASE}/`, { waitUntil: "networkidle" });
await tall.waitForTimeout(1500);
// scroll through to trigger IntersectionObserver reveals, then back to top
await tall.evaluate(async () => {
  const h = document.body.scrollHeight;
  for (let y = 0; y <= h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 400));
});
await tall.screenshot({ path: `${OUT}/01-landing.png` });
console.log("captured 01-landing");

await shot(page, "/clusters", "02-clusters");
await shot(page, "/clusters/aria-residence", "03-cluster-detail");
await shot(page, "/master-plan", "04-master-plan");
await shot(page, "/facilities", "05-facilities");
await shot(page, "/location", "06-location");
await shot(page, "/book", "07-book");
await shot(page, "/insights", "08-insights");

// Buyer
const bctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const bpage = await bctx.newPage();
await login(bpage, DEMO.buyer.email, DEMO.buyer.password);
await shot(bpage, "/account/visits", "09-my-visits");
await shot(bpage, "/account/favorites", "10-favorites");

// Agent
const actx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const apage = await actx.newPage();
await login(apage, DEMO.agent.email, DEMO.agent.password);
await shot(apage, "/app/agent", "11-agent-pipeline");
await shot(apage, "/app/agent/schedule", "12-agent-schedule");

// Admin
const adctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const adpage = await adctx.newPage();
await login(adpage, DEMO.admin.email, DEMO.admin.password);
await shot(adpage, "/app/admin", "13-admin-analytics", { wait: 2200 });
await shot(adpage, "/app/admin/leads", "14-admin-leads");

// Dark theme landing
const dctx = await browser.newContext({ viewport: { width: 1440, height: 2600 } });
await dctx.addInitScript(() => localStorage.setItem("theme", "dark"));
const dpage = await dctx.newPage();
await dpage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await dpage.waitForTimeout(2000);
await dpage.screenshot({ path: `${OUT}/15-landing-dark.png` });
console.log("captured 15-landing-dark");

await browser.close();
console.log("done ->", OUT);
