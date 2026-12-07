/**
 * Environment validation (server-only). Fails fast with a clear message if required
 * env vars are missing or malformed. Import this from server code that needs config.
 *
 * NOTE: never import into client components — it reads server secrets.
 */
import { z } from "zod";

const databaseUrlSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim().replace(/^DATABASE_URL\s*=\s*/, "");
    return trimmed.replace(/^(['"])(.*)\1$/, "$2");
  },
  z
    .string()
    .refine((value) => /^postgres(?:ql)?:\/\/[^/?#]/.test(value) && URL.canParse(value), {
      message: "DATABASE_URL must be a valid PostgreSQL connection URL",
    }),
);

const schema = z.object({
  DATABASE_URL: databaseUrlSchema,
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET must be at least 16 characters"),
  AUTH_URL: z.string().url().optional(),
  BUSINESS_TZ: z.string().default("Asia/Jakarta"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof schema>;

export function getDatabaseUrl(value = process.env.DATABASE_URL): string {
  if (!value?.trim()) throw new Error("DATABASE_URL is not set.");
  const parsed = databaseUrlSchema.safeParse(value);
  if (!parsed.success) throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
  return parsed.data;
}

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
