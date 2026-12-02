/**
 * RBAC — single source of truth for CitraLand roles & permissions.
 * Roles: customer, agent, admin. Mirrors docs/02-architecture.md.
 *
 * Route access is driven by role; fine-grained capabilities gate operations.
 * Agent scoping (agent may only see assigned leads) is enforced at the service/SQL layer,
 * never by hiding UI.
 */
export const ROLES = ["customer", "agent", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "favorite:manage", // customer: save clusters/types
  "booking:manage:own", // customer: manage own visits
  "lead:read:own", // agent: read assigned leads
  "lead:manage", // agent: update assigned leads/status/notes
  "visit:manage", // agent: confirm/complete/cancel visits
  "content:manage", // admin: clusters/types/facilities/articles
  "agent:manage", // admin: manage agents & assignment
  "analytics:read", // admin: funnel analytics
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  customer: ["favorite:manage", "booking:manage:own"],
  agent: ["lead:read:own", "lead:manage", "visit:manage"],
  admin: ["content:manage", "agent:manage", "analytics:read", "lead:manage", "visit:manage"],
};

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

/** Default landing route for a role after login. */
export function homeForRole(role: Role): string {
  switch (role) {
    case "admin":
      return "/app/admin";
    case "agent":
      return "/app/agent";
    default:
      return "/account";
  }
}
