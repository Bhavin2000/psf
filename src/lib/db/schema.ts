import { sql } from "drizzle-orm";
import type { PollContent } from "../../content/events";
import type { Faq } from "../../content/faqs";
import type { Post } from "../../content/posts";
import type { NgoEvent } from "../../content/types";
import { boolean, check, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/* ---------- Accounts (managed by Better Auth) ---------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  city: text("city"),
  phone: text("phone"),
  /** How they appear on public lists: "name" or "anonymous" */
  display: text("display").notNull().default("name"),
  role: text("role").notNull().default("donor"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (t) => [index("session_user_idx").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("account_user_idx").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

/* ---------- Money. Amounts are integer paise. ---------- */

export const donations = pgTable("donations", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: serial("number").notNull().unique(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  donorName: text("donor_name").notNull(),
  donorEmail: text("donor_email").notNull(),
  phone: text("phone"),
  amountPaise: integer("amount_paise").notNull(),
  /** null = general fund */
  eventSlug: text("event_slug"),
  display: text("display").notNull().default("name"),
  city: text("city"),
  message: text("message"),
  status: text("status", { enum: ["created", "paid", "failed", "refunded"] }).notNull().default("created"),
  rzpOrderId: text("rzp_order_id").unique(),
  rzpPaymentId: text("rzp_payment_id").unique(),
  method: text("method"),
  /** true when made without real payment keys */
  isTest: boolean("is_test").notNull().default(false),
  pan: text("pan"),
  address: text("address"),
  receiptNo: text("receipt_no").unique(),
  trackToken: text("track_token").notNull(),
  /** Analytics visitor, only with consent */
  anonId: uuid("anon_id"),
  lang: text("lang").notNull().default("en"),
  createdAt: createdAt(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
}, (t) => [
  check("donations_min_amount", sql`${t.amountPaise} >= 10000`),
  index("donations_event_idx").on(t.eventSlug, t.status),
  index("donations_user_idx").on(t.userId),
  index("donations_email_idx").on(t.donorEmail),
]);

/** One row per financial year. Its row lock keeps receipt numbers gap-free. */
export const receiptCounters = pgTable("receipt_counters", {
  fy: text("fy").primaryKey(),
  lastNo: integer("last_no").notNull().default(0),
});

/** Razorpay events already handled, so a retried webhook does nothing. */
export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  payload: jsonb("payload").notNull(),
  processedAt: createdAt(),
});

/* ---------- Items and time ---------- */

export const itemPledges = pgTable("item_pledges", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Items pledged together share a group */
  groupId: uuid("group_id").notNull(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  eventSlug: text("event_slug").notNull(),
  itemKey: text("item_key").notNull(),
  qty: integer("qty").notNull(),
  qtyReceived: integer("qty_received").notNull().default(0),
  mode: text("mode", { enum: ["dropoff", "pickup"] }).notNull(),
  pickupAddress: text("pickup_address"),
  display: text("display").notNull().default("name"),
  /** Field volunteer who collects it */
  assignedTo: text("assigned_to").references(() => user.id, { onDelete: "set null" }),
  status: text("status", { enum: ["pledged", "received", "partly_received", "cancelled"] }).notNull().default("pledged"),
  createdAt: createdAt(),
}, (t) => [check("item_pledges_qty", sql`${t.qty} > 0`), index("item_pledges_event_idx").on(t.eventSlug), index("item_pledges_user_idx").on(t.userId)]);

export const volunteerSignups = pgTable("volunteer_signups", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  eventSlug: text("event_slug").notNull(),
  roles: text("roles").array().notNull(),
  shift: text("shift", { enum: ["full", "half"] }).notNull(),
  status: text("status", { enum: ["joined", "confirmed", "attended", "no_show", "cancelled"] }).notNull().default("joined"),
  display: text("display").notNull().default("name"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("volunteer_once_per_event").on(t.userId, t.eventSlug), index("volunteer_event_idx").on(t.eventSlug)]);

/* ---------- Community ---------- */

export const celebrationRequests = pgTable("celebration_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  occasion: text("occasion").notNull(),
  forWhom: text("for_whom").notNull(),
  date: text("date").notNull(),
  cause: text("cause").notNull(),
  area: text("area"),
  message: text("message"),
  startAmount: integer("start_amount"),
  adminNote: text("admin_note"),
  eventSlug: text("event_slug"),
  status: text("status", { enum: ["submitted", "in_review", "in_poll", "approved", "declined", "done"] }).notNull().default("submitted"),
  createdAt: createdAt(),
}, (t) => [index("celebration_user_idx").on(t.userId)]);

export const pollVotes = pgTable("poll_votes", {
  pollId: text("poll_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  optionKey: text("option_key").notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.pollId, t.userId] })]);

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  topic: text("topic").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  area: text("area"),
  interests: text("interests").array().notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: createdAt(),
});

/* ---------- Content, edited in /admin ----------
 * One row per event, story or question. The searchable parts are columns; the rest
 * (texts in 3 languages, items, expenses, photos) is one checked document in `data`. */

export const contentEvents = pgTable("content_events", {
  slug: text("slug").primaryKey(),
  status: text("status", { enum: ["draft", "upcoming", "completed", "cancelled"] }).notNull(),
  date: text("date").notNull(),
  data: jsonb("data").$type<NgoEvent>().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("content_events_status_idx").on(t.status, t.date)]);

export const contentPosts = pgTable("content_posts", {
  slug: text("slug").primaryKey(),
  /** A published story with a future publishAt appears by itself at that time */
  status: text("status", { enum: ["draft", "published"] }).notNull(),
  publishAt: timestamp("publish_at", { withTimezone: true }).notNull(),
  data: jsonb("data").$type<Post>().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const contentFaqs = pgTable("content_faqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  sort: integer("sort").notNull(),
  published: boolean("published").notNull().default(true),
  data: jsonb("data").$type<Faq>().notNull(),
  updatedAt: updatedAt(),
});

export const contentPolls = pgTable("content_polls", {
  id: text("id").primaryKey(),
  status: text("status", { enum: ["open", "closed"] }).notNull(),
  celebrationId: uuid("celebration_id").references(() => celebrationRequests.id, { onDelete: "set null" }),
  data: jsonb("data").$type<PollContent>().notNull(),
  createdAt: createdAt(),
});

/** NGO details, team, documents and page texts. See lib/site.ts for the shape. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: updatedAt(),
});

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  bytes: integer("bytes").notNull(),
  uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/** Photos and bills sent by field volunteers. Nothing is public until an editor approves it. */
export const submissions = pgTable("submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventSlug: text("event_slug").notNull(),
  kind: text("kind", { enum: ["photo", "bill"] }).notNull(),
  url: text("url").notNull(),
  note: text("note"),
  /** Rupees, bills only */
  amount: integer("amount"),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("submissions_status_idx").on(t.status)]);

/** Every admin change, with the full value before and after. */
export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  who: text("who").notNull(),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  at: createdAt(),
}, (t) => [index("audit_entity_idx").on(t.entity, t.entityId)]);

/* ---------- Analytics. Can live in its own database (ANALYTICS_DATABASE_URL). ---------- */

/** One row per action, only for visitors who allowed analytics. No IP, email, phone or exact amounts. */
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  anonId: uuid("anon_id").notNull(),
  userId: text("user_id"),
  sessionId: text("session_id"),
  name: text("name").notNull(),
  path: text("path").notNull(),
  locale: text("locale"),
  eventSlug: text("event_slug"),
  props: jsonb("props").$type<Record<string, string | number>>().notNull(),
  source: text("source").notNull(),
  medium: text("medium"),
  campaign: text("campaign"),
  device: text("device").notNull(),
  country: text("country"),
}, (t) => [index("ae_user_idx").on(t.userId, t.ts), index("ae_anon_idx").on(t.anonId, t.ts), index("ae_name_idx").on(t.name, t.ts)]);

export const identityLinks = pgTable("identity_links", {
  anonId: uuid("anon_id").primaryKey(),
  userId: text("user_id").notNull(),
  linkedAt: createdAt(),
}, (t) => [index("identity_user_idx").on(t.userId)]);

/** One row per person, rebuilt nightly. Personalization will read this later. */
export const visitorProfiles = pgTable("visitor_profiles", {
  key: text("key").primaryKey(),
  firstSeen: timestamp("first_seen", { withTimezone: true }).notNull(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull(),
  visits: integer("visits").notNull(),
  locale: text("locale"),
  device: text("device"),
  helpMode: jsonb("help_mode").$type<Record<string, number>>().notNull(),
  viewedEvents: text("viewed_events").array().notNull(),
  donatedCount: integer("donated_count").notNull(),
  pledgedCount: integer("pledged_count").notNull(),
  volunteeredCount: integer("volunteered_count").notNull(),
  updatedAt: updatedAt(),
});

/** Anonymous counters for everyone, including people who said no to analytics. Kept forever. */
export const dailyStats = pgTable("daily_stats", {
  day: text("day").notNull(),
  name: text("name").notNull(),
  path: text("path").notNull(),
  locale: text("locale").notNull(),
  device: text("device").notNull(),
  source: text("source").notNull(),
  count: integer("count").notNull(),
}, (t) => [primaryKey({ columns: [t.day, t.name, t.path, t.locale, t.device, t.source] })]);
