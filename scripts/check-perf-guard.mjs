/**
 * Perf guard: verify the heavy animation chunks (GSAP/Lenis) are NOT in the initial
 * <script> set of key pages. Fetches HTML from a running server (BASE_URL).
 *   BASE_URL=http://localhost:3000 node scripts/check-perf-guard.mjs
 */
const BASE = process.env.BASE_URL || "http://localhost:3000";

async function main() {
  // Discover heavy chunk filenames from .next build output.
  const { readdirSync, readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const dir = ".next/static/chunks";
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith(".js")) files.push(p);
    }
  };
  walk(dir);
  const heavy = [];
  for (const f of files) {
    const s = readFileSync(f, "utf8");
    if (s.includes("ScrollTrigger") || s.includes("smoothWheel")) heavy.push(f.split(/[\\/]/).pop());
  }
  if (heavy.length === 0) {
    console.log("⚠ no heavy animation chunks found (unexpected) — skipping.");
  }

  const pages = ["/", "/clusters", "/book", "/login", "/app/agent"];
  let failed = false;
  for (const p of pages) {
    const res = await fetch(`${BASE}${p}`, { redirect: "manual" });
    const html = await res.text();
    const srcs = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
    const found = srcs.filter((s) => heavy.some((h) => s.includes(h.replace(/\.js$/, ""))));
    if (found.length) {
      console.error(`✗ ${p}: heavy chunk in initial JS -> ${found.join(", ")}`);
      failed = true;
    } else {
      console.log(`✓ ${p}: no heavy chunk in initial JS`);
    }
  }
  if (failed) process.exit(1);
  console.log("perf guard OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
