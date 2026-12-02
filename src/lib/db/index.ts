/**
 * Database client. Node `postgres` driver (dev/scripts/tests; works on Netlify Functions
 * Node runtime). Neon reached over pooled connection string with sslmode=require.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and configure it.");
}

const client = postgres(connectionString, { max: 5, prepare: false });
export const db = drizzle(client, { schema });
export { client, schema };
