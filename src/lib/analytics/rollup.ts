import "server-only";
import { eq, lt, or, inArray, sql } from "drizzle-orm";
import { getAnalyticsDb } from "../db";
import { analyticsEvents, identityLinks, visitorProfiles } from "../db/schema";

const KEEP_DAYS = 90;

/** Nightly: rebuilds one profile per person from the last 90 days, then deletes older raw events. */
export async function rollup() {
  const db = await getAnalyticsDb();
  const e = analyticsEvents;
  const key = sql<string>`coalesce('u:' || ${e.userId}, 'a:' || ${e.anonId})`;
  const times = (name: string) => sql<number>`count(*) filter (where ${e.name} = ${name})::int`;
  const rows = await db.select({
    key, firstSeen: sql<string>`min(${e.ts})`, lastSeen: sql<string>`max(${e.ts})`, visits: sql<number>`count(distinct ${e.sessionId})::int`,
    locale: sql<string | null>`mode() within group (order by ${e.locale})`, device: sql<string | null>`mode() within group (order by ${e.device})`,
    viewed: sql<string[] | null>`array_agg(distinct substr(${e.path}, 9)) filter (where ${e.path} like '/events/%')`,
    donated: times("donate_success"), pledged: times("pledge_submit"), volunteered: times("volunteer_join"),
  }).from(e).groupBy(key);

  for (const r of rows) {
    const total = r.donated + r.pledged + r.volunteered;
    const share = (n: number) => (total ? Math.round((n / total) * 100) / 100 : 0);
    const values = {
      lastSeen: new Date(r.lastSeen), visits: r.visits, locale: r.locale, device: r.device, viewedEvents: r.viewed ?? [], donatedCount: r.donated, pledgedCount: r.pledged, volunteeredCount: r.volunteered,
      helpMode: { money: share(r.donated), items: share(r.pledged), time: share(r.volunteered) }, updatedAt: new Date(),
    };
    // First seen is kept from the oldest run, since raw events disappear after 90 days.
    await db.insert(visitorProfiles).values({ key: r.key, firstSeen: new Date(r.firstSeen), ...values }).onConflictDoUpdate({ target: visitorProfiles.key, set: values });
  }
  const removed = await db.delete(e).where(lt(e.ts, new Date(Date.now() - KEEP_DAYS * 864e5))).returning({ id: e.id });
  return { profiles: rows.length, removed: removed.length };
}

/** Everything we hold about one person's visits. */
export async function forgetVisitor(userId: string | null, anonId: string | null) {
  const db = await getAnalyticsDb();
  const links = userId ? await db.select({ id: identityLinks.anonId }).from(identityLinks).where(eq(identityLinks.userId, userId)) : [];
  const ids = [...links.map((l) => l.id), ...(anonId ? [anonId] : [])];
  const keys = [...ids.map((i) => `a:${i}`), ...(userId ? [`u:${userId}`] : [])];
  if (!keys.length) return;
  await db.transaction(async (tx) => {
    await tx.delete(analyticsEvents).where(or(userId ? eq(analyticsEvents.userId, userId) : undefined, ids.length ? inArray(analyticsEvents.anonId, ids) : undefined));
    if (ids.length) await tx.delete(identityLinks).where(inArray(identityLinks.anonId, ids));
    await tx.delete(visitorProfiles).where(inArray(visitorProfiles.key, keys));
  });
}
