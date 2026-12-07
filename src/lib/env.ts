/**
 * Environment validation (server-only). Fails fast with a clear message if required
 * env vars are missing or malformed. Import this from server code that needs config.
 *
 * NOTE: never import into client components — it reads server secrets.
 */
import { z } from "zod";
import { normalizeDatabaseUrl } from "./db/url";

const schema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .transform((v) => normalizeDatabaseUrl(v))
    .refine((v): v is string => v !== null, {
      message: "DATABASE_URL must be a postgres connection string",
    }),
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET must be at least 16 characters"),
  AUTH_URL: z.string().url().optional(),
  BUSINESS_TZ: z.string().default("Asia/Jakarta"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof schema>;

/** Pure parser over a given source object (testable without touching process.env cache). */
export function parseEnv(source: NodeJS.ProcessEnv = process.env) {
  return schema.safeParse(source);
}

let cached: Env | null = null;

/** Parse & validate process.env once; throws a readable error listing problems. */
export function getEnv(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}\nSee .env.example.`);
  }
  cached = parsed.data;
  return cached;
}
