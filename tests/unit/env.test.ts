import { describe, it, expect } from "vitest";
import { parseEnv } from "@/lib/env";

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
