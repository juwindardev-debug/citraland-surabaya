import { afterEach, describe, it, expect, vi } from "vitest";
import { getDatabaseUrl, parseEnv } from "@/lib/env";

describe("environment validation contract", () => {
  it("accepts a valid configuration", () => {
    const r = parseEnv({
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/x",
      AUTH_SECRET: "0123456789abcdef0123",
    } as unknown as NodeJS.ProcessEnv);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.DATABASE_URL).toContain("postgresql://");
      expect(r.data.BUSINESS_TZ).toBe("Asia/Jakarta");
    }
  });

  it("rejects a non-postgres DATABASE_URL", () => {
    const r = parseEnv({
      DATABASE_URL: "mysql://x",
      AUTH_SECRET: "0123456789abcdef0123",
    } as unknown as NodeJS.ProcessEnv);
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues.some((i) => i.path.join(".") === "DATABASE_URL")).toBe(true);
    }
  });

  it("rejects a short AUTH_SECRET", () => {
    const r = parseEnv({
      DATABASE_URL: "postgresql://x:y@h/d",
      AUTH_SECRET: "short",
    } as unknown as NodeJS.ProcessEnv);
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues.some((i) => i.path.join(".") === "AUTH_SECRET")).toBe(true);
    }
  });
});

describe("database URL configuration", () => {
  const url = "postgresql://db.example.test/app?sslmode=require";

  afterEach(() => vi.unstubAllEnvs());

  it.each([url, `'${url}'`, `DATABASE_URL='${url}'`, ` DATABASE_URL = "${url}" `])(
    "reads a bare or wrapped PostgreSQL URL (%s)",
    (value) => expect(getDatabaseUrl(value)).toBe(url),
  );

  it.each(["DATABASE_URL='not-a-url'", "postgresql:///app", "postgresql://[invalid]", "mysql://db.example.test/app"])(
    "rejects an invalid PostgreSQL setting without including its value (%s)",
    (value) => expect(() => getDatabaseUrl(value)).toThrow(/^DATABASE_URL must be a valid PostgreSQL connection URL\.$/),
  );

  it("loads the sitemap with a pasted database assignment without a connection", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", `DATABASE_URL='${url}'`);
    await expect(import("@/app/sitemap")).resolves.toHaveProperty("default", expect.any(Function));
    const { client } = await import("@/lib/db");
    expect(client.options.host).toEqual(["db.example.test"]);
    await client.end();
  });

  it("redacts driver errors raised during initialization", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", "postgresql://invalid%ZZ@db.example.test/app");
    await expect(import("@/lib/db")).rejects.toEqual(
      new Error("DATABASE_URL could not be parsed by the PostgreSQL driver."),
    );
  });
});
