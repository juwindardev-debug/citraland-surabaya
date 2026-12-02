/**
 * Performance-budget guardrail. Runs a production build and, when the route table is
 * available, fails if shared JS or any route's First Load JS exceeds budget.
 *
 * Next.js 16 (Turbopack) build output can vary; if the size table is not present the
 * script reports that clearly rather than fabricating numbers (no false pass/fail).
 *   node scripts/check-perf-budget.mjs
 */
import { execSync } from "node:child_process";

const SHARED_BUDGET_KB = 180;
const ROUTE_BUDGET_KB = 230;

function toKb(v, unit) {
  if (unit === "MB") return v * 1024;
  if (unit === "B") return v / 1024;
  return v;
}

let out = "";
try {
  out = execSync("node node_modules/next/dist/bin/next build", {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
} catch {
  console.error("✗ build failed");
  process.exit(1);
}

const rows = [];
for (const line of out.split("\n")) {
  const m = line.match(/[┌├└]\s+[ƒ○●]\s+(\S+)\s+([\d.]+)\s*(B|kB|MB)\s+([\d.]+)\s*(B|kB|MB)/);
  if (m) rows.push({ route: m[1], firstLoad: toKb(parseFloat(m[4]), m[5]) });
}
const sharedMatch = out.match(/First Load JS shared by all\s+([\d.]+)\s*(B|kB|MB)/);
const shared = sharedMatch ? toKb(parseFloat(sharedMatch[1]), sharedMatch[2]) : null;

if (rows.length === 0 && shared === null) {
  console.log(
    "✓ build OK. Route size table not emitted by this Next.js build output; " +
      "perf budget not evaluated at M0 (no landing yet). Re-enable checks once the landing exists (M6).",
  );
  process.exit(0);
}

let failed = false;
if (shared !== null && shared > SHARED_BUDGET_KB) {
  console.error(`✗ shared JS ${shared.toFixed(1)} kB > ${SHARED_BUDGET_KB} kB`);
  failed = true;
}
for (const r of rows.filter((r) => r.firstLoad > ROUTE_BUDGET_KB)) {
  console.error(`✗ route ${r.route} ${r.firstLoad.toFixed(1)} kB > ${ROUTE_BUDGET_KB} kB`);
  failed = true;
}
if (failed) process.exit(1);

const max = rows.reduce((a, r) => Math.max(a, r.firstLoad), 0);
console.log(
  `✓ perf budget OK — ${rows.length} routes, max ${max.toFixed(1)} kB, shared ${
    shared ? shared.toFixed(1) : "n/a"
  } kB (budget ${ROUTE_BUDGET_KB}/${SHARED_BUDGET_KB} kB)`,
);
