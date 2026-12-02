# 01 — PRD (Functional Requirements)

Legend: **M**ust · **S**hould · **C**ould. Mirrors how prior projects were specced.

## 1. Brand & Content (public)
- **FR-01 (M)** Landing sinematik: hero (image/video + editorial headline), key stats
  (hectares developed, families, clusters, years), value pillars (Green/Clean/Modern/Connected).
- **FR-02 (M)** Master Plan explorer: interactive site map with clickable cluster pins.
- **FR-03 (M)** Clusters catalogue: grid with filter (status: available/sold-out/coming-soon,
  price range, house type), search, sort.
- **FR-04 (M)** Cluster detail: hero, description, unit types, facilities nearby, location,
  gallery, CTA "Book a Visit" + "Download brochure".
- **FR-05 (M)** House Types: catalogue + detail (bedrooms, bathrooms, land/build area, floors,
  price-from, floor-plan image, gallery). Compare up to 3 types.
- **FR-06 (M)** Facilities directory: categories (16 from the concept: health, education,
  cleanliness, security, worship, fresh market, recreation, banking, community, retail,
  showroom, culinary, sports, water treatment, clubhouse, entertainment) with cards.
- **FR-07 (M)** Location & connectivity: map (embed + static fallback), key travel times,
  address.
- **FR-08 (M)** Editorial: News/Promo articles list + detail (CMS-managed), Promo cards.
- **FR-09 (S)** Testimonials (influencer/resident quotes) carousel.
- **FR-10 (S)** FAQ accordion.
- **FR-11 (C)** Virtual tour (embedded 360 / video).

## 2. Lead & Booking (the funnel — core)
- **FR-12 (M)** Lead form (name, phone, email, city, interest=cluster/type, message). Creates a
  **Lead** with status `new`. Anti-spam: rate limit + honeypot.
- **FR-13 (M)** **Book a site visit**: pick date + time slot; slots are capacity-limited and
  **cannot be double-booked** (DB constraint). Creates a Visit linked to a Lead.
- **FR-14 (M)** Confirmation page + reference code; (mock) email/WA confirmation.
- **FR-15 (M)** Download brochure → captures a lead (gated asset).

## 3. Accounts & Roles
- **FR-16 (M)** Auth (Argon2id), roles: **customer** (buyer), **agent** (sales), **admin**.
- **FR-17 (M)** Customer "My Visits": see booked visits, reschedule/cancel (respecting slots).
- **FR-18 (M)** Saved/favorites: save clusters/types; comparison list (session + account).

## 4. Agent & Admin
- **FR-19 (M)** Agent dashboard: incoming leads (pipeline: new → contacted → visit-scheduled →
  negotiating → won/lost), update status, notes, assign.
- **FR-20 (M)** Visit schedule calendar for agent (day view), confirm/complete/cancel.
- **FR-21 (M)** Admin: manage clusters, house types, facilities, promos/news (CRUD), agents,
  and a **funnel analytics dashboard** (leads by source/status, visits booked, conversion).
- **FR-22 (M)** RBAC + audit log on sensitive actions.

## 5. Cross-cutting
- **FR-23 (M)** Bilingual ID/EN; dark/light (default **light** for this brand — warm ivory;
  dark optional "evening" theme).
- **FR-24 (M)** Responsive, reduced-motion support, WCAG 2.2 AA.

## Non-Functional
- **NFR-01** Perf: LCP landing < 2.5s; 3D/parallax lazy; app shared JS < 180 kB.
- **NFR-02** A11y: AA contrast (both themes), keyboard, axe-clean.
- **NFR-03** Security: RBAC, Zod, rate limit, CSP nonce, audit, anti double-booking at DB level.
- **NFR-04** Data integrity: visit slot uniqueness; atomic lead+visit creation.
- **NFR-05** Deploy: Netlify + Neon US-East, 0 prod vulns.
- **NFR-06** Money: integer Rupiah BIGINT; no floating-point money math (ADR-0004).
- **NFR-07** Privacy: synthetic demo data; privacy notice + consent; cross-border processing note (08).

## Acceptance Criteria (examples)
- **AC-01** Book a visit for a taken slot → rejected with a clear message; no partial write.
- **AC-02** Lead created via form appears in agent dashboard with status `new` immediately.
- **AC-03** Agent moving a lead to `won` records an audit entry; agent only sees own/assigned leads (scoped).
- **AC-04** Cluster page shows only available types; sold-out cluster shows "sold out".
- **AC-05** Landing LCP < 2.5s; hero imagery lazy + fallback; no heavy 3D in app pages.
- **AC-06** All public UI text in ID & EN; theme toggle persists.

---

## M0 Architectural Refinements (authoritative — supersede where noted)

### Currency
- All prices stored & handled as **integer Rupiah, `BIGINT` (`price_from_idr`)**; no cents, no floats
  (ADR-0004). Display via `Intl` id-ID. Any price shown in the demo is **illustrative** unless marked
  verified.

### Booking integrity (FR-13/FR-17 — expanded)
- **AC-07** Concurrent booking of the last capacity unit → exactly one succeeds; the other is
  rejected; `booked_count` never exceeds `capacity`.
- **AC-08** A lead can hold **at most one active visit** (`scheduled|confirmed`); a second active
  booking is rejected (partial unique index). Cancelled/completed visits are kept in history.
- **AC-09** **Idempotency**: repeating a booking request with the **same idempotency key + payload**
  returns the original result (no duplicate visit); same key + **different payload** is rejected.
- **AC-10** **Cancel** releases capacity exactly once; `booked_count` never goes negative.
- **AC-11** **Reschedule** is atomic (reserve new + release old in one transaction); failure rolls back.

### Guest vs account (FR-12/FR-17 — expanded)
- **AC-12** Guest booking works without an account via a **hashed, high-entropy guest access token**
  with expiry; knowing only email/phone grants no access.
- **AC-13** Registered customer (`leads.customer_user_id`) sees own visits; reschedule/cancel obey
  business rules.

### Prospect lifecycle & attribution (FR-19/FR-21 — expanded)
- **AC-14** Every meaningful lead status change writes a `lead_status_history` row **in the same
  transaction**.
- **AC-15** Marketing attribution (`utm_*`, referrer, landing_page) is captured at lead creation and
  **not overwritten** on follow-up.
- **AC-16** Analytics support: leads by source & status, lead→visit conversion, visit→won conversion,
  avg response time, avg time-to-visit, agent performance, stale pipeline.

### Privacy & disclaimers
- **AC-17** Site displays: "Independent Concept Redesign — An unofficial portfolio project. Not
  commissioned by, affiliated with, or endorsed by CitraLand or Ciputra Group."
- **AC-18** Demo uses **synthetic** personal data only; a privacy notice & consent capture exist
  (see `08-privacy-and-data.md`).

