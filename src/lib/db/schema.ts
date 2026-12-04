/**
 * CitraLand Surabaya — Database schema (Drizzle ORM / PostgreSQL).
 *
 * Independent concept redesign (unofficial portfolio project). Demo data is synthetic.
 *
 * Conventions:
 *  - UUID PKs (gen_random_uuid()).
 *  - Money = integer Rupiah, BIGINT (no floats). Values are within JS safe-integer range
 *    for this domain (property prices << 2^53); format with Intl id-ID. (ADR-0004)
 *  - Timestamps = timestamptz; business timezone Asia/Jakarta.
 *  - Booking integrity: conditional-UPDATE capacity guard + partial unique active-visit
 *    per lead + idempotency keys. (ADR-0003)
 */
import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/* --------------------------------- enums ---------------------------------- */
export const userRole = pgEnum("user_role", ["customer", "agent", "admin"]);
export const clusterStatus = pgEnum("cluster_status", ["available", "coming_soon", "sold_out"]);
export const leadStatus = pgEnum("lead_status", [
  "new",
  "contacted",
  "visit_scheduled",
  "negotiating",
  "won",
  "lost",
]);
export const leadSource = pgEnum("lead_source", [
  "website",
  "brochure",
  "whatsapp",
  "walk_in",
  "ads",
  "referral",
  "other",
]);
export const visitStatus = pgEnum("visit_status", ["scheduled", "confirmed", "completed", "cancelled"]);
export const articleCategory = pgEnum("article_category", ["news", "promo"]);
export const consentType = pgEnum("consent_type", ["data", "marketing"]);
export const idempotencyScope = pgEnum("idempotency_scope", ["booking"]);

/* -------------------------------- identity -------------------------------- */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    role: userRole("role").notNull().default("customer"),
    locale: text("locale").notNull().default("id"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

export const agents = pgTable(
  "agents",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title"),
    phone: text("phone"),
    bio: text("bio"),
    photoUrl: text("photo_url"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("agents_user_uq").on(t.userId)],
);

/* -------------------------------- property -------------------------------- */
export const clusters = pgTable(
  "clusters",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    description: text("description"),
    status: clusterStatus("status").notNull().default("available"),
    locationNote: text("location_note"),
    heroImageUrl: text("hero_image_url"),
    mapX: numeric("map_x"),
    mapY: numeric("map_y"),
    priceFromIdr: bigint("price_from_idr", { mode: "number" }).notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("clusters_slug_uq").on(t.slug),
    index("clusters_status_idx").on(t.status),
    check("clusters_price_nonneg", sql`${t.priceFromIdr} >= 0`),
  ],
);

export const houseTypes = pgTable(
  "house_types",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    clusterId: uuid("cluster_id")
      .notNull()
      .references(() => clusters.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    bedrooms: integer("bedrooms").notNull().default(0),
    bathrooms: integer("bathrooms").notNull().default(0),
    landAreaM2: integer("land_area_m2").notNull().default(0),
    buildAreaM2: integer("build_area_m2").notNull().default(0),
    floors: integer("floors").notNull().default(1),
    priceFromIdr: bigint("price_from_idr", { mode: "number" }).notNull().default(0),
    floorPlanUrl: text("floor_plan_url"),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("house_types_cluster_slug_uq").on(t.clusterId, t.slug),
    index("house_types_cluster_idx").on(t.clusterId),
    check(
      "house_types_vals_nonneg",
      sql`${t.bedrooms} >= 0 and ${t.bathrooms} >= 0 and ${t.landAreaM2} >= 0 and ${t.buildAreaM2} >= 0 and ${t.priceFromIdr} >= 0`,
    ),
  ],
);

export const houseTypeImages = pgTable(
  "house_type_images",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    houseTypeId: uuid("house_type_id")
      .notNull()
      .references(() => houseTypes.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt"),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("house_type_images_type_idx").on(t.houseTypeId, t.position)],
);

export const facilities = pgTable(
  "facilities",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    description: text("description"),
    icon: text("icon"),
    imageUrl: text("image_url"),
    highlights: jsonb("highlights").$type<string[]>(),
    gallery: jsonb("gallery").$type<{ url: string; alt?: string }[]>(),
    mapX: numeric("map_x"),
    mapY: numeric("map_y"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("facilities_slug_uq").on(t.slug), index("facilities_category_idx").on(t.category)],
);

export const clusterFacilities = pgTable(
  "cluster_facilities",
  {
    clusterId: uuid("cluster_id")
      .notNull()
      .references(() => clusters.id, { onDelete: "cascade" }),
    facilityId: uuid("facility_id")
      .notNull()
      .references(() => facilities.id, { onDelete: "cascade" }),
    distanceNote: text("distance_note"),
  },
  (t) => [primaryKey({ columns: [t.clusterId, t.facilityId] })],
);

/* --------------------------- prospect & booking --------------------------- */
export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    code: text("code").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    city: text("city"),
    clusterId: uuid("cluster_id").references(() => clusters.id, { onDelete: "set null" }),
    houseTypeId: uuid("house_type_id").references(() => houseTypes.id, { onDelete: "set null" }),
    message: text("message"),
    source: leadSource("source").notNull().default("website"),
    status: leadStatus("status").notNull().default("new"),
    assignedAgentId: uuid("assigned_agent_id").references(() => agents.id, { onDelete: "set null" }),
    customerUserId: uuid("customer_user_id").references(() => users.id, { onDelete: "set null" }),
    guestAccessTokenHash: text("guest_access_token_hash"),
    guestTokenExpiresAt: timestamp("guest_token_expires_at", { withTimezone: true }),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    utmContent: text("utm_content"),
    referrer: text("referrer"),
    landingPage: text("landing_page"),
    firstContactedAt: timestamp("first_contacted_at", { withTimezone: true }),
    wonAt: timestamp("won_at", { withTimezone: true }),
    lostAt: timestamp("lost_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("leads_code_uq").on(t.code),
    index("leads_status_idx").on(t.status),
    index("leads_agent_idx").on(t.assignedAgentId),
    index("leads_customer_idx").on(t.customerUserId),
    index("leads_created_idx").on(t.createdAt),
  ],
);

export const leadStatusHistory = pgTable(
  "lead_status_history",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    oldStatus: leadStatus("old_status"),
    newStatus: leadStatus("new_status").notNull(),
    changedBy: uuid("changed_by").references(() => users.id, { onDelete: "set null" }),
    changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
    note: text("note"),
  },
  (t) => [index("lead_status_history_lead_idx").on(t.leadId, t.changedAt)],
);

export const visitSlots = pgTable(
  "visit_slots",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    capacity: integer("capacity").notNull().default(1),
    bookedCount: integer("booked_count").notNull().default(0),
    locationNote: text("location_note"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("visit_slots_window_uq").on(t.startsAt, t.endsAt),
    index("visit_slots_starts_idx").on(t.startsAt),
    check(
      "visit_slots_capacity_ck",
      sql`${t.capacity} >= 0 and ${t.bookedCount} >= 0 and ${t.bookedCount} <= ${t.capacity} and ${t.endsAt} > ${t.startsAt}`,
    ),
  ],
);

export const visits = pgTable(
  "visits",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    slotId: uuid("slot_id")
      .notNull()
      .references(() => visitSlots.id, { onDelete: "restrict" }),
    status: visitStatus("status").notNull().default("scheduled"),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    rescheduledAt: timestamp("rescheduled_at", { withTimezone: true }),
  },
  (t) => [
    index("visits_lead_idx").on(t.leadId),
    index("visits_slot_idx").on(t.slotId),
    // One ACTIVE visit per lead; history (cancelled) is preserved. (ADR-0003)
    uniqueIndex("visits_one_active_per_lead")
      .on(t.leadId)
      .where(sql`${t.status} in ('scheduled','confirmed')`),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    clusterId: uuid("cluster_id").references(() => clusters.id, { onDelete: "cascade" }),
    houseTypeId: uuid("house_type_id").references(() => houseTypes.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "favorites_exactly_one_target",
      sql`(${t.clusterId} is not null) <> (${t.houseTypeId} is not null)`,
    ),
    uniqueIndex("favorites_user_cluster_uq")
      .on(t.userId, t.clusterId)
      .where(sql`${t.clusterId} is not null`),
    uniqueIndex("favorites_user_type_uq")
      .on(t.userId, t.houseTypeId)
      .where(sql`${t.houseTypeId} is not null`),
  ],
);

/* --------------------------------- content -------------------------------- */
export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    body: text("body"),
    coverUrl: text("cover_url"),
    category: articleCategory("category").notNull().default("news"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("articles_slug_uq").on(t.slug), index("articles_category_idx").on(t.category)],
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    author: text("author").notNull(),
    role: text("role"),
    quote: text("quote").notNull(),
    avatarUrl: text("avatar_url"),
    rating: integer("rating").notNull().default(5),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("testimonials_rating_ck", sql`${t.rating} between 1 and 5`)],
);

export const faqs = pgTable("faqs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  position: integer("position").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ---------------------------- security & audit ---------------------------- */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type"),
    entityId: uuid("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    ip: text("ip"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_entity_idx").on(t.entityType, t.entityId),
    index("audit_actor_idx").on(t.actorId, t.createdAt),
  ],
);

export const consents = pgTable(
  "consents",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    type: consentType("type").notNull().default("marketing"),
    granted: boolean("granted").notNull(),
    policyVersion: text("policy_version").notNull().default("v1"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("consents_lead_idx").on(t.leadId)],
);

export const idempotencyKeys = pgTable(
  "idempotency_keys",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    key: text("key").notNull(),
    scope: idempotencyScope("scope").notNull().default("booking"),
    requestHash: text("request_hash").notNull(),
    responseJson: jsonb("response_json").$type<Record<string, unknown>>(),
    status: text("status").notNull().default("pending"), // pending | completed
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("idempotency_key_uq").on(t.key)],
);

/* -------------------------------- relations ------------------------------- */
export const usersRelations = relations(users, ({ one, many }) => ({
  agent: one(agents, { fields: [users.id], references: [agents.userId] }),
  leads: many(leads),
  favorites: many(favorites),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  user: one(users, { fields: [agents.userId], references: [users.id] }),
  leads: many(leads),
}));

export const clustersRelations = relations(clusters, ({ many }) => ({
  houseTypes: many(houseTypes),
  facilities: many(clusterFacilities),
}));

export const houseTypesRelations = relations(houseTypes, ({ one, many }) => ({
  cluster: one(clusters, { fields: [houseTypes.clusterId], references: [clusters.id] }),
  images: many(houseTypeImages),
}));

export const houseTypeImagesRelations = relations(houseTypeImages, ({ one }) => ({
  houseType: one(houseTypes, { fields: [houseTypeImages.houseTypeId], references: [houseTypes.id] }),
}));

export const clusterFacilitiesRelations = relations(clusterFacilities, ({ one }) => ({
  cluster: one(clusters, { fields: [clusterFacilities.clusterId], references: [clusters.id] }),
  facility: one(facilities, { fields: [clusterFacilities.facilityId], references: [facilities.id] }),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  cluster: one(clusters, { fields: [leads.clusterId], references: [clusters.id] }),
  houseType: one(houseTypes, { fields: [leads.houseTypeId], references: [houseTypes.id] }),
  agent: one(agents, { fields: [leads.assignedAgentId], references: [agents.id] }),
  customer: one(users, { fields: [leads.customerUserId], references: [users.id] }),
  visits: many(visits),
  statusHistory: many(leadStatusHistory),
}));

export const visitsRelations = relations(visits, ({ one }) => ({
  lead: one(leads, { fields: [visits.leadId], references: [leads.id] }),
  slot: one(visitSlots, { fields: [visits.slotId], references: [visitSlots.id] }),
}));

/* ---------------------------------- types --------------------------------- */
export type User = typeof users.$inferSelect;
export type Agent = typeof agents.$inferSelect;
export type Cluster = typeof clusters.$inferSelect;
export type HouseType = typeof houseTypes.$inferSelect;
export type Facility = typeof facilities.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type VisitSlot = typeof visitSlots.$inferSelect;
export type Visit = typeof visits.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
