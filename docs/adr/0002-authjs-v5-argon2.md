# ADR-0002 — Authentication: Auth.js v5 (pinned) + Argon2id, isolated

## Status
Accepted (M0).

## Context
Prompt requires verifying the current state/appropriateness of the auth package before committing,
and not silently swapping the auth architecture. Options: Auth.js v5 (beta), Auth.js v4 (stable but
older App-Router ergonomics), or a hand-rolled session system.

## Decision
Use **Auth.js v5 = `next-auth@5.0.0-beta.32`**, pinned, with **Credentials provider** and
**Argon2id** (`hash-wasm`, server-only). Wrap it behind our own module (`src/lib/auth/*`) exposing
`auth`, `signIn`, `signOut`, `requireUser`, `requireRole`, `requireAgent`. JWT session strategy;
httpOnly/secure/sameSite cookies.

## Rationale
- v5 is the App-Router-native line; `5.0.0-beta.32` peer-supports **Next 16** and **React 19**.
- Credentials + Argon2id matches our needs (no external IdP for a portfolio demo).
- Wrapping behind our helpers isolates the beta dependency → swappable with minimal blast radius.

## Alternatives
- **Auth.js v4** (stable): solid, but weaker App Router/server-action ergonomics; still viable fallback.
- **Hand-rolled sessions** (DB-backed opaque tokens): more control, but more security surface to own
  and test; rejected for scope.

## Trade-offs
- "beta" label → pin exact version; no auto-upgrade; covered by unit + E2E auth tests.
- Credentials-only → no OAuth SSO (not required here).

## Security rules (enforced)
- Argon2id **server-only** (OWASP params: m=19456, t=2, p=1). Never expose hashes/secrets/signing
  material to the browser. Session cookie httpOnly + secure + sameSite=lax.
- RBAC enforced server-side in every service/action; never trust client-supplied role.

## Consequences
- If v5 is abandoned or a CVE lands, swap to v4 or hand-rolled via our wrapper (documented path).
- Auth logic must be unit-tested (hash/verify, session shaping, role guards).
