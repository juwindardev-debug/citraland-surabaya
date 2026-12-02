import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing (Argon2id)", () => {
  it("produces a PHC-encoded Argon2id hash and verifies the correct password", async () => {
    const hash = await hashPassword("Password123!");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword("Password123!", hash)).toBe(true);
  });
  it("rejects a wrong password", async () => {
    const hash = await hashPassword("Password123!");
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
  it("uses a random salt (same password → different hashes)", async () => {
    const [a, b] = await Promise.all([hashPassword("same"), hashPassword("same")]);
    expect(a).not.toBe(b);
  });
  it("returns false on a malformed hash instead of throwing", async () => {
    expect(await verifyPassword("x", "not-a-hash")).toBe(false);
  });
});
