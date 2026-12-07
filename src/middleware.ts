import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { homeForRole, type Role } from "@/lib/auth/permissions";

const isDev = process.env.NODE_ENV !== "production";

function buildCsp(nonce: string): string {
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `'self' 'nonce-${nonce}' 'strict-dynamic'`;
  const connectSrc = isDev ? "'self' ws: wss:" : "'self'";
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "media-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    isDev ? "" : "upgrade-insecure-requests",
  ]
    .filter(Boolean)
    .join("; ");
}

const PROTECTED_PREFIXES = ["/account", "/app"];
const AUTH_PAGES = ["/login", "/register"];

// Auth.js cookie names: HTTPS deployments use the `__Secure-` prefix, plain HTTP
// (e.g. localhost) does not. `getToken` derives its decryption salt from the cookie
// name, so both the name and the salt must match the one used at sign-in.
const SESSION_COOKIE_NAMES = [
  { name: "__Secure-authjs.session-token", secureCookie: true },
  { name: "authjs.session-token", secureCookie: false },
] as const;

/**
 * Read the session role WITHOUT mutating cookies. Unlike the `auth()` wrapper,
 * `getToken` only decodes the incoming JWT; it never re-issues the session cookie.
 * This is what keeps `signOut()` (which deletes the cookie) from being undone by a
 * middleware-issued replacement cookie on the very same response.
 */
async function readSessionRole(req: NextRequest): Promise<Role | undefined> {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) return undefined;
  for (const { name, secureCookie } of SESSION_COOKIE_NAMES) {
    try {
      const token = await getToken({ req, secret, cookieName: name, salt: name, secureCookie });
      if (token) return (token.role as Role | undefined) ?? "customer";
    } catch {
      // Try the next cookie variant.
    }
  }
  return undefined;
}

export default async function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const role = await readSessionRole(req);
  const isLoggedIn = role !== undefined;

  let response: NextResponse | null = null;

  const isProtected = PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
  const isAuthPage = AUTH_PAGES.includes(path);

  if (isAuthPage && isLoggedIn && role) {
    response = NextResponse.redirect(new URL(homeForRole(role), nextUrl));
  } else if (isProtected && !isLoggedIn) {
    const url = new URL("/login", nextUrl);
    url.searchParams.set("callbackUrl", path);
    response = NextResponse.redirect(url);
  } else if (isLoggedIn && role) {
    // Role gates (defense-in-depth; pages/actions re-check server-side).
    if (path === "/app/admin" || path.startsWith("/app/admin/")) {
      if (role !== "admin") response = NextResponse.redirect(new URL(homeForRole(role), nextUrl));
    } else if (path === "/app/agent" || path.startsWith("/app/agent/")) {
      if (role !== "agent" && role !== "admin") {
        response = NextResponse.redirect(new URL(homeForRole(role), nextUrl));
      }
    }
  }

  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const out = response ?? NextResponse.next({ request: { headers: requestHeaders } });
  out.headers.set("Content-Security-Policy", csp);
  return out;
}

export const config = {
  // Pages only (exclude /api so Auth.js owns its cookies — avoids CSRF dup).
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|yaml|woff|woff2)$).*)",
  ],
};
