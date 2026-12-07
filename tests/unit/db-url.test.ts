import { describe, it, expect } from "vitest";
import { normalizeDatabaseUrl, describeDatabaseTarget } from "@/lib/db/url";

describe("normalizeDatabaseUrl", () => {
  it("passes through a clean postgres URL unchanged", () => {
    const url = "postgresql://user:pass@host:5432/db?sslmode=require";
    expect(normalizeDatabaseUrl(url)).toBe(url);
  });

  it("unwraps a pasted .env assignment with double quotes", () => {
    const raw = 'DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"';
    expect(normalizeDatabaseUrl(raw)).toBe(
      "postgresql://user:pass@host:5432/db?sslmode=require",
    );
  });

  it("unwraps a pasted .env assignment with single quotes", () => {
    const raw = "DATABASE_URL='postgresql://user:pass@host:5432/db'";
    expect(normalizeDatabaseUrl(raw)).toBe("postgresql://user:pass@host:5432/db");
  });

  it("unwraps a pasted .env assignment without quotes", () => {
    const raw = "DATABASE_URL=postgresql://user:pass@host:5432/db";
    expect(normalizeDatabaseUrl(raw)).toBe("postgresql://user:pass@host:5432/db");
  });

  it("keeps a bare quoted URL intact", () => {
    expect(normalizeDatabaseUrl('"postgres://a:b@h:5432/d"')).toBe(
      "postgres://a:b@h:5432/d",
    );
  });

  it("accepts the postgres:// scheme as well as postgresql://", () => {
    expect(normalizeDatabaseUrl("postgres://a:b@h:5432/d")).toBe(
      "postgres://a:b@h:5432/d",
    );
  });

  it("returns null for empty / missing values", () => {
    expect(normalizeDatabaseUrl("")).toBeNull();
    expect(normalizeDatabaseUrl(undefined)).toBeNull();
    expect(normalizeDatabaseUrl(null)).toBeNull();
    expect(normalizeDatabaseUrl("   ")).toBeNull();
  });

  it("returns null for a non-postgres scheme", () => {
    expect(normalizeDatabaseUrl("mysql://x")).toBeNull();
    expect(normalizeDatabaseUrl("https://example.com")).toBeNull();
  });

  it("returns null for junk strings", () => {
    expect(normalizeDatabaseUrl("not a url")).toBeNull();
    expect(normalizeDatabaseUrl("undefined")).toBeNull();
  });
});

describe("describeDatabaseTarget", () => {
  it("never leaks credentials", () => {
    const target = describeDatabaseTarget(
      "postgresql://neon_user:supersecret@ep-abc.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require",
    );
    expect(target).not.toContain("supersecret");
    expect(target).not.toContain("neon_user");
    expect(target).toContain("ep-abc.c-8.us-east-2.aws.neon.tech");
    expect(target).toContain("/neondb");
  });

  it("reports missing/invalid input without throwing", () => {
    expect(describeDatabaseTarget(undefined)).toContain("missing or invalid");
    expect(describeDatabaseTarget("mysql://x")).toContain("missing or invalid");
  });
});
