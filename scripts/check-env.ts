/**
 * Env check script — run `pnpm env:check`. Validates .env without starting the app.
 */
import "dotenv/config";
import { getEnv } from "../src/lib/env";

try {
  const env = getEnv();
  console.log("✓ Environment valid.");
  console.log(`  NODE_ENV=${env.NODE_ENV} BUSINESS_TZ=${env.BUSINESS_TZ}`);
  console.log(`  DATABASE_URL host: ${new URL(env.DATABASE_URL).host}`);
  console.log(`  AUTH_SECRET: set (${env.AUTH_SECRET.length} chars)`);
  if (env.AUTH_URL) console.log(`  AUTH_URL: ${env.AUTH_URL}`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
