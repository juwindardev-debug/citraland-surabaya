import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { can, homeForRole, type Permission, type Role } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { agents } from "@/lib/db/schema";

export async function getSession() {
  return auth();
}

/** Require an authenticated user (any role). Redirects to /login otherwise. */
export async function requireUser(callbackUrl?: string) {
  const session = await auth();
  if (!session?.user) {
    const url = callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login";
    redirect(url);
  }
  return session;
}

/** Require one of the given roles. Redirects to the user's home if not allowed. */
export async function requireRole(...roles: Role[]) {
  const session = await requireUser();
  const role = session.user.role as Role;
  if (!roles.includes(role)) redirect(homeForRole(role));
  return session;
}

/** Require a specific permission; redirect to the user's home if lacking. */
export async function requirePermission(permission: Permission) {
  const session = await requireUser();
  const role = session.user.role as Role;
  if (!can(role, permission)) redirect(homeForRole(role));
  return session;
}

/**
 * Require an active agent and return the agent row (DB-backed, so it reflects changes
 * without waiting for JWT refresh). Redirects non-agents to their home.
 */
export async function requireAgent() {
  const session = await requireUser("/app/agent");
  const role = session.user.role as Role;
  if (role !== "agent" && role !== "admin") redirect(homeForRole(role));

  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.userId, session.user.id))
    .limit(1);
  if (!agent) redirect(homeForRole(role)); // agent role but no agent row
  return { session, agent };
}
