/**
 * CitraLand Surabaya — reset (truncate all data). Handy before a clean re-seed.
 *   pnpm db:reset
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, client } from "../src/lib/db";

async function main() {
  console.log("Resetting CitraLand demo data (truncating all tables)…");
  await db.execute(sql`
    TRUNCATE TABLE
      audit_logs, consents, idempotency_keys,
      visits, visit_slots, lead_status_history, leads,
      favorites, house_type_images, house_types, cluster_facilities, facilities,
      clusters, articles, testimonials, faqs,
      agents, users
    RESTART IDENTITY CASCADE;
  `);
  console.log("Done.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
