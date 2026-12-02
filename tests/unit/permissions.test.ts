import { describe, it, expect } from "vitest";
import { can, isRole, homeForRole, permissionsFor, ROLES } from "@/lib/auth/permissions";

describe("permissions", () => {
  it("customer can manage favorites & own bookings, not leads/content", () => {
    expect(can("customer", "favorite:manage")).toBe(true);
    expect(can("customer", "booking:manage:own")).toBe(true);
    expect(can("customer", "lead:manage")).toBe(false);
    expect(can("customer", "content:manage")).toBe(false);
  });
  it("agent can read/manage own leads & visits, not content/admin", () => {
    expect(can("agent", "lead:read:own")).toBe(true);
    expect(can("agent", "lead:manage")).toBe(true);
    expect(can("agent", "visit:manage")).toBe(true);
    expect(can("agent", "content:manage")).toBe(false);
    expect(can("agent", "analytics:read")).toBe(false);
  });
  it("admin can manage content/agents & read analytics", () => {
    expect(can("admin", "content:manage")).toBe(true);
    expect(can("admin", "agent:manage")).toBe(true);
    expect(can("admin", "analytics:read")).toBe(true);
  });
  it("null/undefined roles have no permissions", () => {
    expect(can(null, "favorite:manage")).toBe(false);
    expect(can(undefined, "analytics:read")).toBe(false);
  });
  it("isRole narrows valid roles", () => {
    for (const r of ROLES) expect(isRole(r)).toBe(true);
    expect(isRole("owner")).toBe(false);
    expect(isRole("")).toBe(false);
  });
  it("homeForRole routes each role", () => {
    expect(homeForRole("admin")).toBe("/app/admin");
    expect(homeForRole("agent")).toBe("/app/agent");
    expect(homeForRole("customer")).toBe("/account");
  });
  it("permissionsFor is stable", () => {
    expect(permissionsFor("admin")).toContain("content:manage");
    expect(permissionsFor("customer")).not.toContain("analytics:read");
  });
});
