/**
 * Normalize a PostgreSQL connection string that may arrive in a "dirty" shape
 * because it was pasted into a hosting dashboard env var together with its
 * `.env` assignment (e.g. `DATABASE_URL="postgresql://…"`) or wrapped in quotes.
 *
 * Returns the cleaned connection string, or `null` when it does not look like a
 * usable postgres URL. Never throws, and never leaks credentials in messages.
 */

export function normalizeDatabaseUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let value = raw.trim();

  // Unwrap a pasted assignment such as `DATABASE_URL=postgresql://…`.
  // The key must be a bare identifier, so the part before the first `=` must not
  // contain `/`, `:`, `@`, `?` or whitespace — that keeps real URLs (whose only
  // `=` is inside the query string, e.g. `?sslmode=require`) untouched.
  const eq = value.indexOf("=");
  if (eq !== -1) {
    const key = value.slice(0, eq).trim();
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      value = value.slice(eq + 1).trim();
    }
  }

  // Strip one layer of matching surrounding quotes.
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  if (!value) return null;

  // Must be a postgres URL with a hostname.
  try {
    const url = new URL(value);
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") return null;
    if (!url.hostname) return null;
  } catch {
    return null;
  }

  return value;
}

/** Credential-free description of a database target, safe to include in errors/logs. */
export function describeDatabaseTarget(raw: string | undefined | null): string {
  const normalized = normalizeDatabaseUrl(raw);
  if (!normalized) return "(missing or invalid DATABASE_URL)";
  try {
    const url = new URL(normalized);
    const port = url.port ? `:${url.port}` : "";
    return `${url.protocol}//${url.hostname}${port}${url.pathname}`;
  } catch {
    return "(unparseable DATABASE_URL)";
  }
}
