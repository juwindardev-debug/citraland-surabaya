/**
 * Database client. Node `postgres` driver (dev/scripts/tests; works on Netlify Functions
 * Node runtime). Neon reached over pooled connection string with sslmode=require.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getDatabaseUrl } from "../env";
import * as schema from "./schema";

function createClient() {
  const connectionString = getDatabaseUrl();
  try {
    return postgres(connectionString, { max: 5, prepare: false });
  } catch {
    throw new Error("DATABASE_URL could not be parsed by the PostgreSQL driver.");
  }
}

const client = createClient();
export const db = drizzle(client, { schema });
export { client, schema };
