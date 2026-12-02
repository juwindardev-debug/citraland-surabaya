# 08 — Privacy & Data Protection

> Applies to this **independent concept redesign** (unofficial portfolio project). The demo uses
> **synthetic data only** — no real customer PII.

## 1. Data we collect (in this demo)
Lead/booking form: **name, phone, email, city**, optional message, property interest, and marketing
attribution (`utm_*`, referrer, landing page). Registered users: email, name, password hash (Argon2id),
optional phone. Visit records: slot, status, notes.

## 2. Purpose & lawful basis (concept)
- To respond to enquiries and arrange **site visits** (legitimate interest / consent).
- Marketing follow-up **only with explicit consent** (checkbox on the form → `consents` table).
- Demo data is synthetic; there is no real processing of real individuals.

## 3. Consent
- Explicit **marketing consent** checkbox; recorded in `consents` (type, granted, policy_version,
  timestamp). Withdrawable.
- A short **privacy notice** is shown near every form (link to a privacy page).

## 4. Access control & minimization
- Leads/visits visible only to authorized roles: the assigned **agent** (SQL-scoped), **admin**.
- Customers see only their own visits (via `leads.customer_user_id`).
- **Guest access** uses a **hashed, high-entropy token** with expiry — knowing email/phone alone
  grants no access.
- Collect the minimum fields necessary; never store raw secrets; password hashes are Argon2id.

## 5. Retention
- Concept default: leads/visits retained 24 months from last activity, then anonymized/deleted.
- Audit logs retained 12 months. Configurable; documented for a real deployment.

## 6. Data-subject requests (delete/access)
- Provide a documented process (contact) to request access/deletion; deletion anonymizes PII on
  leads/visits while preserving aggregate analytics (status counts) without identifiers.

## 7. Cross-border processing
- Neon **US-East (Ohio)** hosting implies **cross-border** data processing. For a **real** production
  deployment handling real customers, this requires a **privacy/data-processing review** (lawful
  transfer basis, DPA) **before** onboarding real PII. For this demo (synthetic data) it is acceptable
  and disclosed.

## 8. Audit
- Sensitive actions (lead status change, assignment, visit confirm/cancel, admin CRUD) are written to
  `audit_logs` (actor, action, entity, metadata, timestamp).

## 9. Disclaimers shown on the site
- "Independent Concept Redesign — An unofficial portfolio project. Not commissioned by, affiliated
  with, or endorsed by CitraLand or Ciputra Group."
- Demo figures (prices, availability, testimonials, promos, statistics) labelled **ilustrasi/demo**.
