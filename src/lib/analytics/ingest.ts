import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { getEvent, getPost } from "../content";
import { getAnalyticsDb } from "../db";
import { analyticsEvents, dailyStats, identityLinks } from "../db/schema";

/** Sent by the browser. Anything else it sends is dropped. */
export const browserEvents = ["page_view", "tab_view", "amount_pick", "blog_read", "share_click", "lang_change"] as const;
/** Written only by our own server code, so nobody can fake them. */
type ServerEvent = "donate_start" | "donate_success" | "donate_fail" | "pledge_submit" | "volunteer_join" | "celebrate_request" | "poll_vote";

type Item = { name: string; path: string; eventSlug?: string | null; props?: Record<string, string | number> };
type Who = { anonId: string | null; userId: string | null; sessionId?: string | null; locale: string; device: string; country: string | null; source: string; medium?: string | null; campaign?: string | null };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|python|wget/i;
export const isBot = (ua: string | null) => !ua || BOTS.test(ua);
export const deviceOf = (ua: string) => (/ipad|tablet/i.test(ua) ? "tablet" : /mobi|android/i.test(ua) ? "mobile" : "desktop");
export const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

/** The random visitor id, only when they said yes to analytics. */
export async function consentedVisitor() {
  const c = await cookies();
  const id = c.get("aid")?.value ?? "";
  return c.get("consent")?.value === "yes" && UUID.test(id) ? id : null;
}

const pages = new Set(["/", "/events", "/blog", "/about", "/volunteer", "/faq", "/privacy", "/celebrate", "/donate", "/thank-you", "/account", "/reset-password", "/field"]);
/** "/hi/events/book-drive" → "/events/book-drive". Private and made-up addresses never reach the table. */
export async function cleanPath(raw: string): Promise<string | null> {
  const path = raw.split(/[?#]/)[0].replace(/^\/(en|hi|mr)(?=\/|$)/, "").replace(/\/$/, "") || "/";
  if (pages.has(path)) return path;
  if (path.startsWith("/track/")) return "/track";
  const [, kind, slug] = /^\/(events|blog)\/([a-z0-9-]+)$/.exec(path) ?? [];
  if (kind && (kind === "events" ? await getEvent(slug) : await getPost(slug))) return path;
  return null;
}

export async function store(items: Item[], who: Who) {
  if (!items.length) return;
  const db = await getAnalyticsDb();
  const day = today();
  // Counters without any person attached, for every visitor.
  const counts = new Map<string, typeof dailyStats.$inferInsert>();
  for (const i of items) {
    const key = `${i.name}|${i.path}`;
    const row = counts.get(key) ?? { day, name: i.name, path: i.path, locale: who.locale, device: who.device, source: who.source, count: 0 };
    row.count++;
    counts.set(key, row);
  }
  await db.insert(dailyStats).values([...counts.values()]).onConflictDoUpdate({
    target: [dailyStats.day, dailyStats.name, dailyStats.path, dailyStats.locale, dailyStats.device, dailyStats.source],
    set: { count: sql`${dailyStats.count} + excluded.count` },
  });
  if (!who.anonId) return;
  const { anonId } = who;
  await db.insert(analyticsEvents).values(items.map((i) => ({ ...who, anonId, name: i.name, path: i.path, eventSlug: i.eventSlug ?? null, props: i.props ?? {} })));
  if (who.userId) {
    // First time we see this browser signed in: its earlier visits belong to the same person.
    const [linked] = await db.insert(identityLinks).values({ anonId, userId: who.userId }).onConflictDoNothing().returning();
    if (linked) await db.update(analyticsEvents).set({ userId: who.userId }).where(and(eq(analyticsEvents.anonId, anonId), isNull(analyticsEvents.userId)));
  }
}

/** Records something that happened on the server. Never delays or breaks the visitor's request. */
export async function track(name: ServerEvent, d: { path: string; locale: string; eventSlug?: string | null; userId?: string | null; props?: Record<string, string | number>; anonId?: string | null }) {
  try {
    const h = await headers();
    const ua = h.get("user-agent") ?? "";
    const anonId = d.anonId !== undefined ? d.anonId : await consentedVisitor();
    const who: Who = { anonId, userId: d.userId ?? null, locale: d.locale, device: deviceOf(ua), country: h.get("cf-ipcountry"), source: "server" };
    after(() => store([{ name, path: d.path, eventSlug: d.eventSlug, props: d.props }], who).catch((e) => console.error("Analytics", e)));
  } catch (e) { console.error("Analytics", e); }
}

export const amountBand = (rupees: number) => (rupees < 500 ? "under 500" : rupees < 1000 ? "500-999" : rupees < 5000 ? "1000-4999" : "5000+");
