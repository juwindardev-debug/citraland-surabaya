# 03 — Database Design (revised for M0)

Postgres via Drizzle. **Money = integer Rupiah (`BIGINT`)** — no floats, no cents (ADR-0004).
**Timestamps = `timestamptz`**; business timezone **Asia/Jakarta**. UUID PKs (`gen_random_uuid()`).

## Enums
- `user_role`: customer | agent | admin
- `cluster_status`: available | coming_soon | sold_out
- `lead_status`: new | contacted | visit_scheduled | negotiating | won | lost
- `lead_source`: website | brochure | whatsapp | walk_in | ads | referral | other
- `visit_status`: scheduled | confirmed | completed | cancelled

## Tables — 18 total

### Identity
**users** — id, email(uq), password_hash, name, phone?, role(default 'customer'), locale(default 'id'),
is_active(default true), created_at, updated_at

**agents** — id, user_id(uq→users, cascade), title, phone, bio, photo_url, is_active(default true),
created_at

### Property
**clusters** — id, slug(uq), name, tagline, description, status(default 'available'),
location_note, hero_image_url, map_x(numeric), map_y(numeric), price_from_idr(BIGINT default 0),
sort_order(default 0), is_published(default true), created_at, updated_at
CHECK: price_from_idr >= 0

**house_types** — id, cluster_id(→clusters, cascade), slug, name, bedrooms(default 0),
bathrooms(default 0), land_area_m2(default 0), build_area_m2(default 0), floors(default 1),
price_from_idr(BIGINT default 0), floor_plan_url, description, is_active(default true), created_at,
updated_at; **UNIQUE(cluster_id, slug)**
CHECK: bedrooms>=0, bathrooms>=0, land_area_m2>=0, build_area_m2>=0, price_from_idr>=0

**house_type_images** — id, house_type_id(→house_types, cascade), url, alt, position(default 0),
created_at

**facilities** — id, slug(uq), name, category, description, icon, image_url, created_at

**cluster_facilities** — cluster_id(→clusters, cascade), facility_id(→facilities, cascade),
distance_note?; **PK(cluster_id, facility_id)**

### Prospect & booking
**leads** — id, code(uq), name, phone, email, city, cluster_id?(→clusters, set null),
house_type_id?(→house_types, set null), message, source(default 'website'),
status(default 'new'), assigned_agent_id?(→agents, set null),
**customer_user_id?**(→users, set null) — links registered buyers (ADR-0004/§5.4),
**guest_access_token_hash?**, **guest_token_expires_at?**,
utm_source?, utm_medium?, utm_campaign?, utm_content?, referrer?, landing_page?,
created_at, updated_at, first_contacted_at?, won_at?, lost_at?
CHECK: status in enum

**lead_status_history** — id, lead_id(→leads, cascade), old_status?, new_status,
changed_by?(→users, set null), changed_at(default now()), note?
— one row per meaningful status change, written **in the same transaction** as the update.

**visit_slots** — id, starts_at(timestamptz), ends_at(timestamptz), capacity(default 1),
booked_count(default 0), location_note?, is_active(default true), created_at;
**UNIQUE(starts_at, ends_at, coalesce(location_note,''))** (via unique index);
CHECK: capacity>=0 AND booked_count>=0 AND booked_count<=capacity AND ends_at>starts_at

**visits** — id, lead_id(→leads, cascade), slot_id(→visit_slots, restrict), status(default 'scheduled'),
notes?, created_by?(→users, set null), created_at, updated_at, cancelled_at?, completed_at?
CHECK: status in enum
- **Partial unique index `visits_one_active_per_lead`** — `UNIQUE(lead_id) WHERE status IN
  ('scheduled','confirmed')` (ADR-0003). History (cancelled/completed) is preserved and never blocks
  a legitimate re-book.

**favorites** — id, user_id(→users, cascade), cluster_id?(→clusters, cascade),
house_type_id?(→house_types, cascade), created_at
- **CHECK `favorites_exactly_one_target`**: `(cluster_id IS NOT NULL) <> (house_type_id IS NOT NULL)`
- **Partial unique** `favorites_user_cluster_uq` on `(user_id, cluster_id) WHERE cluster_id IS NOT NULL`
- **Partial unique** `favorites_user_type_uq` on `(user_id, house_type_id) WHERE house_type_id IS NOT NULL`
  (ADR-0005)

### Content
**articles** — id, slug(uq), title, excerpt, body, cover_url, category(default 'news'),
published_at?, is_published(default true), created_at
CHECK: category in ('news','promo')

**testimonials** — id, author, role, quote, avatar_url, rating(int), sort_order(default 0),
is_published(default true), created_at; CHECK: rating BETWEEN 1 AND 5

**faqs** — id, question, answer, position(default 0), is_published(default true), created_at

### Security & audit
**audit_logs** — id, actor_id?(→users, set null), action, entity_type?, entity_id?(uuid),
metadata(jsonb)?, ip?, created_at — index on (entity_type, entity_id) and (actor_id, created_at)

**consents** — id, lead_id?(→leads, set null), user_id?(→users, set null), type(default 'marketing'),
granted(bool), policy_version, created_at — records consent for data/marketing (privacy).

**idempotency_keys** — id, key(uq), scope(default 'booking'), request_hash, response_json(jsonb)?,
status(default 'pending'), created_at, completed_at? — guards booking retries (§5.3, ADR-0003).
- **UNIQUE(key)**; same key + different `request_hash` ⇒ 409; same key + same hash ⇒ replay stored result.

## Concurrency & integrity (authoritative)
- **Slot reservation** (inside one transaction):
  `UPDATE visit_slots SET booked_count = booked_count + 1 WHERE id = $1 AND is_active = TRUE AND booked_count < capacity RETURNING id`
  → 0 rows ⇒ reject "slot penuh"; whole tx rolls back (no orphan lead, no partial visit).
- **One active visit per lead** enforced by partial unique index (above).
- **Cancel**: lock visit row, verify status, set cancelled, `booked_count = booked_count - 1`
  (guarded `WHERE booked_count > 0`), commit atomically.
- **Reschedule**: reserve new slot → release old → update visit, all in one tx; rollback on any failure.
- Agent data access scoped in SQL (`WHERE assigned_agent_id = :agentId`); never rely on UI hiding.
- All counter mutations keep `0 <= booked_count <= capacity` (CHECK + guarded UPDATEs).

## Seed (demo, synthetic — no real PII)
~6 clusters, ~10 house types, 16 facilities, ~8 visit slots over a week (Asia/Jakarta), a few leads
across statuses (with history + attribution), 3–4 testimonials, 3 FAQs, 4 articles (news/promo).
Demo accounts: `admin@citraland.test`, `agent@citraland.test`, `buyer@citraland.test` — password
`Password123!` (demo only; seeded explicitly; not a real credential).
