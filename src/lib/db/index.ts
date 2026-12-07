/**
 * Database client. Node `postgres` driver (dev/scripts/tests; works on Netlify Functions
 * Node runtime). Neon reached over pooled connection string with sslmode=require.
 *
 * The client is created lazily on first use so that merely importing this module
 * (e.g. when Next.js imports `/sitemap.xml`, which pulls in the catalog service)
 * never throws or opens a socket during build-time module evaluation. Connection
 * problems surface only when a query is actually executed, and the error never
 * contains the raw connection string.
 */
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres, { type Sql } from "postgres";
import * as schema from "./schema";
import { normalizeDatabaseUrl, describeDatabaseTarget } from "./url";

let _client: Sql | null = null;
let _db: PostgresJsDatabase<typeof schema> | null = null;

function getClient(): Sql {
  if (_client) return _client;
  const raw = process.env.DATABASE_URL;
  const connectionString = normalizeDatabaseUrl(raw);
  if (!connectionString) {
    throw new Error(
      `DATABASE_URL is missing or invalid (${describeDatabaseTarget(raw)}). ` +
        `Expected a postgres connection string like ` +
        `postgresql://user:pass@host:5432/db. See .env.example.`,
    );
  }
  _client = postgres(connectionString, { max: 5, prepare: false });
  return _client;
}

function getDb(): PostgresJsDatabase<typeof schema> {
  if (_db) return _db;
  _db = drizzle(getClient(), { schema });
  return _db;
}

/**
 * Lazy `db` proxy: forwards every access to the real Drizzle instance, creating
 * it (and the underlying pool) on first use. Keeps the familiar `db.select()` /
 * `db.insert()` call sites working unchanged.
 */
export const db: PostgresJsDatabase<typeof schema> = new Proxy(
  {} as PostgresJsDatabase<typeof schema>,
  {
    get(_target, prop, receiver) {
      return Reflect.get(getDb() as object, prop, receiver);
    },
  },
);

/**
 * Lazy pool accessor. Read `client.end()` (used by scripts/tests to close the pool)
 * only touches the real pool if one was ever created.
 */
export const client: Sql = new Proxy({} as Sql, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient() as object, prop, receiver);
  },
});

export { schema };
