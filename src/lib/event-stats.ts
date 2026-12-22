import "server-only";
import { and, count, countDistinct, desc, eq, inArray, ne, notInArray, sql, sum } from "drizzle-orm";
import type { NgoEvent } from "@/content/types";
import { getDb, type Db } from "./db";
import { donations, itemPledges, volunteerSignups } from "./db/schema";
import { isLocal } from "./env";
import { publicName } from "./format";
import type { EventStats, Supporter, SupporterTab } from "./types";

const paidFor = (slug: string) =>
  and(eq(donations.eventSlug, slug), eq(donations.status, "paid"), isLocal ? undefined : eq(donations.isTest, false));
const pledgedFor = (slug: string) => and(eq(itemPledges.eventSlug, slug), ne(itemPledges.status, "cancelled"));
const joinedFor = (slug: string) => and(eq(volunteerSignups.eventSlug, slug), notInArray(volunteerSignups.status, ["cancelled", "no_show"]));

/** Offline totals from the content plus everything that came through the website. */
export async function getEventStats(event: NgoEvent): Promise<EventStats> {
  const db = await getDb();
  const [[money], [vols], perItem, [givers]] = await Promise.all([
    db.select({ paise: sum(donations.amountPaise), donors: countDistinct(donations.donorEmail) }).from(donations).where(paidFor(event.slug)),
    db.select({ n: count() }).from(volunteerSignups).where(joinedFor(event.slug)),
    db.select({ key: itemPledges.itemKey, qty: sum(itemPledges.qty) }).from(itemPledges).where(pledgedFor(event.slug)).groupBy(itemPledges.itemKey),
    db.select({ n: countDistinct(itemPledges.email) }).from(itemPledges).where(pledgedFor(event.slug)),
  ]);
  const online = new Map(perItem.map((r) => [r.key, Number(r.qty)]));
  return {
    raised: event.offline.raised + Math.round(Number(money.paise ?? 0) / 100),
    donors: event.offline.donors + money.donors,
    volunteers: event.offline.volunteers + vols.n,
    itemGivers: event.offline.itemGivers + givers.n,
    items: Object.fromEntries((event.items ?? []).map((i) => [i.key, i.alreadyPledged + (online.get(i.key) ?? 0)])),
  };
}

const PAGE = 20;

/** Names only. Emails, phone numbers and amounts never leave this function. */
export async function getSupporters(event: NgoEvent, tab: SupporterTab, opts: { offset: number; q: string; userId?: string }) {
  const db = await getDb();
  const shown = (display: string, name: string) => (display === "anonymous" ? "" : publicName(name));
  let online: Supporter[] = [];

  if (tab === "donors") {
    const rows = await db
      .selectDistinctOn([donations.donorEmail], { name: donations.donorName, display: donations.display, city: donations.city, userId: donations.userId, at: donations.paidAt })
      .from(donations).where(paidFor(event.slug)).orderBy(donations.donorEmail, desc(donations.paidAt));
    rows.sort((a, b) => Number(b.at) - Number(a.at));
    online = rows.map((r) => ({ name: shown(r.display, r.name), sub: r.display === "anonymous" ? "" : (r.city ?? ""), isYou: !!opts.userId && r.userId === opts.userId }));
  } else if (tab === "volunteers") {
    const { user } = await import("./db/schema");
    const rows = await db
      .select({ name: user.name, display: volunteerSignups.display, roles: volunteerSignups.roles, userId: volunteerSignups.userId })
      .from(volunteerSignups).innerJoin(user, eq(user.id, volunteerSignups.userId)).where(joinedFor(event.slug)).orderBy(desc(volunteerSignups.createdAt));
    online = rows.map((r) => ({ name: shown(r.display, r.name), sub: "", roles: r.roles, isYou: r.userId === opts.userId }));
  } else {
    const names = new Map((event.items ?? []).map((i) => [i.key, i.name.en.toLowerCase()]));
    const rows = await db
      .select({
        name: sql<string>`max(${itemPledges.name})`, display: sql<string>`max(${itemPledges.display})`, userId: sql<string | null>`max(${itemPledges.userId})`,
        items: sql<{ k: string; n: number }[]>`json_agg(json_build_object('k', ${itemPledges.itemKey}, 'n', ${itemPledges.qty}))`,
      })
      .from(itemPledges).where(pledgedFor(event.slug)).groupBy(itemPledges.groupId).orderBy(desc(sql`max(${itemPledges.createdAt})`));
    online = rows.map((r) => ({ name: shown(r.display, r.name), sub: r.items.map((i) => `${i.n} ${names.get(i.k) ?? i.k}`).join(", "), isYou: !!opts.userId && r.userId === opts.userId }));
  }

  const offline: Supporter[] = event.offline.people[tab].map((p) => (tab === "volunteers" ? { name: p.name, sub: "", roles: [p.sub], isYou: false } : { ...p, isYou: false }));
  const needle = opts.q.trim().toLowerCase();
  const all = [...online, ...offline].filter((p) => !needle || p.name.toLowerCase().includes(needle));
  const next = opts.offset + PAGE < all.length ? opts.offset + PAGE : null;
  return { people: all.slice(opts.offset, opts.offset + PAGE), next, named: all.length };
}

/** Takes the open transaction: asking for a second connection inside one would wait on itself. */
export async function remainingFor(db: Pick<Db, "select">, event: NgoEvent, keys: string[]) {
  const rows = keys.length
    ? await db.select({ key: itemPledges.itemKey, qty: sum(itemPledges.qty) }).from(itemPledges).where(and(pledgedFor(event.slug), inArray(itemPledges.itemKey, keys))).groupBy(itemPledges.itemKey)
    : [];
  const online = new Map(rows.map((r) => [r.key, Number(r.qty)]));
  return new Map((event.items ?? []).map((i) => [i.key, Math.max(0, i.needed - i.alreadyPledged - (online.get(i.key) ?? 0))]));
}
