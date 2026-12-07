# CitraLand Surabaya — Deploy Guide (Neon + Netlify, free tier)

Independent concept redesign (unofficial portfolio project). Steps assume Windows PowerShell + `pnpm`.

## 0. Prerequisites
- Neon (free) + Netlify (free) accounts; GitHub repo.
- `npx netlify-cli` (no global install) or the Netlify dashboard UI.

## 1. Database — Neon (US East / Ohio)
> Region **must** be US East (Ohio) to colocate with Netlify functions.

1. Neon → **New Project** → region **AWS us-east-2 (Ohio)** → database `neondb`.
2. Copy the **pooled** connection string (`...-pooler...neon.tech/neondb?sslmode=require`).
3. Apply schema + seed:
   ```powershell
   powershell -NoProfile -File scripts/seed-remote.ps1 -DatabaseUrl "postgresql://USER:PASS@HOST/neondb?sslmode=require"
   ```
   (runs `pnpm db:migrate` then `pnpm db:seed`). Dataset is small; direct seed is fine.

## 2. Deploy — Netlify
1. Import the GitHub repo (`netlify.toml` already configured for Next 16 / OpenNext; `.npmrc` sets pnpm public-hoist).
2. **Environment variables** in the **"Live app"** scope (NOT "Your computer"):
   | Key | Value |
   |---|---|
   | `DATABASE_URL` | Neon pooled connection string (sslmode=require) |
   | `AUTH_SECRET` | long random string (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`) |
   | `AUTH_URL` | the final site URL, e.g. `https://citraland-xxxx.netlify.app` |
   | `BUSINESS_TZ` | `Asia/Jakarta` |
3. **Deploy** (`pnpm build`, publish `.next`).
4. **Make the site Public**: Site configuration → Access & security → Who can see it → Public.

> Enter only the URL values for `DATABASE_URL` and `AUTH_URL` in Netlify, without a variable-name prefix or surrounding quotes. `AUTH_URL` must equal the real site URL or login redirects to the wrong host.

## 3. Smoke test live
```powershell
powershell -NoProfile -File scripts/smoke-live.ps1 -BaseUrl "https://citraland-xxxx.netlify.app"
```
Checks public pages, security headers, and admin/agent/buyer logins + RBAC.

## 4. Booking write-path proof
```powershell
$env:BASE_URL="https://citraland-xxxx.netlify.app"; node scripts/live-booking.mjs
```
Books a site visit on the live site (Netlify → Neon) and prints the manage URL.

## 5. Screenshots
```powershell
$env:BASE_URL="https://citraland-xxxx.netlify.app"; node scripts/screenshots.mjs
```

## Demo accounts (password `Password123!`)
`admin@citraland.test` · `agent@citraland.test` · `buyer@citraland.test`

## Troubleshooting
- **Login bounces to localhost** → `AUTH_URL` mismatch in "Live app".
- **Secrets scan fails** → keep `SECRETS_SCAN_OMIT_KEYS="AUTH_URL"` in `netlify.toml`.
- **pnpm install fails on Netlify** → ensure `.npmrc` `public-hoist-pattern[]=*`.
- **Site shows login wall** → set Public.
