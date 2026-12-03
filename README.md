# CitraLand Surabaya — Premium Township Website (Project #4)

> **Our own premium concept** for the brand **CitraLand Surabaya** (a real township developer,
> "The Singapore of Surabaya"). **The name stays "CitraLand Surabaya"** — but the **concept,
> design and system are ours**: we use the real site (https://citralandsurabaya.com/) only as an
> **example / reference / inspiration**, not a 1:1 copy. We rebuild the *experience* far more
> elegantly, and add a **real lead + site-visit booking system** behind the forms.
> Status: specs complete → ready to start **M0 (fondasi)**.

## The idea (name same, concept ours)
CitraLand Surabaya is a master-planned green township in West Surabaya (thousands of hectares,
thousands of families, decades of track record). We take that **domain & brand** as the example,
and design **our own** premium property experience:
- A calm, **editorial "warm architectural luxury"** visual (forest green + sand/ivory + brass,
  serif display, imagery-led) — a level above the original's busy layout. Light-first, with an
  optional "evening" dark theme.
- **Interactive master plan**, cluster & house-type catalogues with filter/search/compare.
- A **real funnel**: lead form → **Book a Site Visit** (calendar + capacity-limited slots,
  **atomic anti-double-booking**) → confirmation → **agent CRM pipeline** + **visit calendar** →
  **admin funnel analytics** (recharts).
- Bilingual ID/EN, WCAG AA, fast (lazy hero media / GSAP / 3D).

## How we use the reference site
We studied it to understand the **business domain & expected sections** (hero + exclusive-offer
form, About/vision, Product: Residential/High-Rise/Commercial, Facilities, Location &
connectivity, News/Promo, Contact, testimonials, FAQ). We then **design our own concept** around
those needs — not clone their layout. (References that inform the *craft* are listed in
`docs/07-design-references.md`.)

## Stack (same proven baseline as #1–#3, + a few justified additions)
Next.js **16.4.6** (Turbopack) · React 19 · Tailwind v4 · Drizzle · Neon (US-East) · Auth.js v5 + Argon2id · Zod ·
next-intl (ID/EN) · next-themes · recharts · Radix/cva · embla · tanstack-table · RHF · cmdk ·
vaul · **react-day-picker** · **@tanstack/react-query** · motion · (lazy) GSAP/Lenis.
Playwright + axe · Vitest. Deploy Netlify + Neon.

## Quality gates (replica-skill + standard)
- **contrast.py** — WCAG-AA on our (dark + light) design tokens.
- **parity.py** — feature matrix of **our PRD spec** vs. what we build (must/should/could).
- **imgdiff.py** — layout regression on our landing (before/after refactors).
Plus typecheck, lint, Vitest, Playwright + axe, `audit --prod`, perf-budget (shared JS < 180 kB).

## Docs
- [00 Product brief](docs/00-product-brief.md) · [01 PRD](docs/01-prd.md)
- [02 Architecture & stack](docs/02-architecture.md) · [03 Database design](docs/03-database-design.md)
- [04 Design system](docs/04-design-system.md) · [05 Deployment](docs/05-deployment-free-tier.md)
- [06 Roadmap & QA](docs/06-roadmap-qa.md) · [07 Design references](docs/07-design-references.md)
- [08 Privacy & data](docs/08-privacy-and-data.md) · [09 QA & security](docs/09-qa-security.md)
- [10 Deploy guide](docs/10-deploy-guide.md) · [11 Case study](docs/11-case-study.md)
- Milestone reports `docs/10-m0…`, `docs/11-m1…`…`docs/18-m8-completion-report.md`
- [ADRs](docs/adr/) — 0001 Next 16 · 0002 Auth.js v5 · 0003 Booking integrity · 0004 Rupiah BIGINT · 0005 Favorites

## Demo accounts (password `Password123!`)
`admin@citraland.test` · `agent@citraland.test` · `buyer@citraland.test`

## Status — through M8 (Hardening & QA) ✅ verified
M0–M8 complete & verified: **63 unit**, **35 E2E** (incl. axe + security), **13/13** booking-integrity
harness (concurrency), typecheck/lint clean, **0 prod vulnerabilities**, dual-theme AA, perf guard.
M9 deployment artifacts ready (`scripts/seed-remote.ps1`, `smoke-live.ps1`, `live-booking.mjs`,
`screenshots.mjs`, `docs/10-deploy-guide.md`); live deploy requires owner Neon/Netlify credentials.
Screenshots captured from the production build (`docs/screenshots/`).

### Local quickstart
```bash
pnpm install
cp .env.example .env          # DATABASE_URL (docker: localhost:5433/citraland), AUTH_SECRET, BUSINESS_TZ
pnpm db:migrate               # apply schema (18 tables)
pnpm db:seed                  # synthetic demo data (password: Password123!)
pnpm dev                      # http://localhost:3000
```

### Quality gates
```bash
pnpm typecheck && pnpm lint && pnpm test   # unit/integration
pnpm gates                                 # contrast (light+dark, AA) + parity report
pnpm test:e2e                              # Playwright + axe (needs a built app)
pnpm audit:prod                            # production dependency audit
node scripts/check-perf-guard.mjs          # no heavy JS in initial load
```

> **Disclaimer (shown on the site):** Independent Concept Redesign — An unofficial portfolio
> project. Not commissioned by, affiliated with, or endorsed by CitraLand or Ciputra Group. All
> figures are illustrative/demo.
