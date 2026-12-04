# Security Report

## Posture (verified)
- **Headers** (all routes): CSP (nonce + strict-dynamic), X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy, HSTS (prod), **COOP same-origin**, **CORP same-origin**, X-Permitted-Cross-Domain-Policies none. (E2E `security.spec.ts` green.)
- **Auth**: Auth.js v5 + Argon2id (hash-wasm); JWT session; secure cookies.
- **Authz**: RBAC layered — middleware gate + server-side page/action checks (customer/agent/admin). Verified by E2E RBAC matrix.
- **Input**: Zod server-side validation on all mutations (lead/booking/auth); React output escaping; parameterised SQL (Drizzle).
- **Rate limiting**: in-memory sliding window on lead/booking/login (per-instance — serverless caveat documented).
- **Secrets**: `env.ts` validates server-side only; no secrets in client bundle; Netlify secrets-scan omit config in place.
- **Booking integrity**: atomic capacity + idempotency + partial unique active visit (13/13 harness).

## Dependency audit
- `pnpm audit --prod` → **No known vulnerabilities found**.

## Known limitations
- Rate-limit is per-instance (not distributed). For production-grade throttling, add a shared store (e.g. Upstash Redis) — out of scope (free-tier, no extra service).
- Map uses public OSM tiles (no secret); POIs illustrative.

## Recommendation
Before public launch, consider: distributed rate limiting, periodic `audit` in CI, and (if indexing enabled) a CSP report-only rollout.
