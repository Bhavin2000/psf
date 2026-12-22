import "server-only";
import { and, desc, gte, lte, sql, eq, like } from "drizzle-orm";
import { getAnalyticsDb } from "../db";
import { analyticsEvents, dailyStats } from "../db/schema";
import { today } from "./ingest";

export const ranges = [7, 30, 90] as const;
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);

/** Numbers for /admin/analytics: the last `days` days next to the same number of days before. */
export async function analyticsReport(days: number) {
  const db = await getAnalyticsDb();
  const end = today(), start = addDays(end, 1 - days), prevEnd = addDays(start, -1), prevStart = addDays(prevEnd, 1 - days);
  const d = dailyStats;
  const between = (a: string, b: string) => and(gte(d.day, a), lte(d.day, b));
  const views = and(between(start, end), eq(d.name, "page_view"));
  const total = sql<number>`sum(${d.count})::int`;
  const people = async (a: string, b: string) => {
    const [r] = await db.select({ n: sql<number>`count(distinct coalesce(${analyticsEvents.userId}, ${analyticsEvents.anonId}::text))::int` }).from(analyticsEvents)
      .where(and(gte(analyticsEvents.ts, new Date(`${a}T00:00:00+05:30`)), lte(analyticsEvents.ts, new Date(`${b}T23:59:59.999+05:30`))));
    return r.n;
  };
  const top = (col: typeof d.path | typeof d.source | typeof d.locale | typeof d.device, where = views, n = 8) =>
    db.select({ label: col, count: total }).from(d).where(where).groupBy(col).orderBy(desc(total)).limit(n);

  const [byDay, names, prevNames, visitors, prevVisitors, donateViews, prevDonateViews, paths, stories, sources, locales, devices] = await Promise.all([
    db.select({ day: d.day, n: total }).from(d).where(and(between(prevStart, end), eq(d.name, "page_view"))).groupBy(d.day),
    db.select({ name: d.name, n: total }).from(d).where(between(start, end)).groupBy(d.name),
    db.select({ name: d.name, n: total }).from(d).where(between(prevStart, prevEnd)).groupBy(d.name),
    people(start, end), people(prevStart, prevEnd),
    db.select({ n: total }).from(d).where(and(views, eq(d.path, "/donate"))), db.select({ n: total }).from(d).where(and(between(prevStart, prevEnd), eq(d.name, "page_view"), eq(d.path, "/donate"))),
    top(d.path), top(d.path, and(between(start, end), eq(d.name, "blog_read"), like(d.path, "/blog/%")), 5), top(d.source), top(d.locale), top(d.device),
  ]);
  const map = new Map(byDay.map((r) => [r.day, r.n]));
  const count = (list: typeof names, name: string) => list.find((r) => r.name === name)?.n ?? 0;
  const pair = (name: string) => ({ now: count(names, name), before: count(prevNames, name) });
  return {
    start, end,
    series: Array.from({ length: days }, (_, i) => ({ day: addDays(start, i), now: map.get(addDays(start, i)) ?? 0, before: map.get(addDays(prevStart, i)) ?? 0 })),
    views: pair("page_view"), visitors: { now: visitors, before: prevVisitors },
    funnel: { opened: { now: donateViews[0]?.n ?? 0, before: prevDonateViews[0]?.n ?? 0 }, started: pair("donate_start"), paid: pair("donate_success") },
    pledges: pair("pledge_submit"), volunteers: pair("volunteer_join"), shares: pair("share_click"),
    paths, stories, sources, locales, devices,
  };
}
