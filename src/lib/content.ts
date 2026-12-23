import { cacheLife, cacheTag } from "next/cache";
import { activePoll, events as starterEvents } from "@/content/events";
import { faqs as starterFaqs } from "@/content/faqs";
import { posts as starterPosts } from "@/content/posts";
import type { NgoEvent } from "@/content/types";
import { getDb } from "./db";
import { buildingWithoutDb } from "./build-phase";
import { getSite } from "./site";

/**
 * The only place pages read content from. Results are cached until an admin saves something:
 * lib/publish.ts then clears the matching tag and the pages rebuild on the next visit.
 */

/** Everything, including drafts and cancelled drives. For receipts and accounts, never for public lists. */
async function allEvents(): Promise<NgoEvent[]> {
  "use cache";
  cacheLife("max");
  cacheTag("events");
  if (buildingWithoutDb) return starterEvents;
  return (await (await getDb()).query.contentEvents.findMany()).map((r) => ({ ...r.data, updatedAt: r.updatedAt.toISOString() }));
}

export async function getEvents() {
  return (await allEvents()).filter((e) => e.status === "upcoming" || e.status === "completed");
}
export const getEvent = async (slug: string) => (await getEvents()).find((e) => e.slug === slug) ?? null;
export const getAnyEvent = async (slug: string) => (await allEvents()).find((e) => e.slug === slug) ?? null;

export async function getUpcomingEvents() {
  return (await getEvents()).filter((e) => e.status === "upcoming").sort((a, b) => a.date.localeCompare(b.date));
}

export async function getCompletedEvents() {
  return (await getEvents()).filter((e) => e.status === "completed").sort((a, b) => b.date.localeCompare(a.date));
}

/** The next drive, promoted in the header, home page and "support the next drive" cards. */
export async function getFeaturedEvent() {
  return (await getUpcomingEvents())[0] ?? null;
}

export const spentOn = (e: NgoEvent) => e.expenses.reduce((a, x) => a + x.amount, 0);

export async function getImpact() {
  const all = await getEvents();
  const done = all.filter((e) => e.status === "completed");
  return {
    drives: done.length,
    people: done.reduce((a, e) => a + e.peopleHelped, 0),
    raised: all.reduce((a, e) => a + e.offline.raised, 0),
    spent: done.reduce((a, e) => a + spentOn(e), 0),
    volunteers: done.reduce((a, e) => a + e.offline.volunteers, 0),
  };
}

/** Published stories. A scheduled one shortens this cache so that it appears on time by itself. */
export async function getPosts() {
  "use cache";
  cacheTag("posts");
  const newest = <T extends { date: string }>(list: T[]) => [...list].sort((a, b) => b.date.localeCompare(a.date));
  if (buildingWithoutDb) {
    cacheLife("max");
    return newest(starterPosts);
  }
  const rows = await (await getDb()).query.contentPosts.findMany({ where: (t, { eq }) => eq(t.status, "published") });
  const now = Date.now();
  const next = Math.min(...rows.map((r) => r.publishAt.getTime()).filter((t) => t > now));
  if (Number.isFinite(next)) {
    const seconds = Math.max(60, Math.ceil((next - now) / 1000));
    cacheLife({ stale: 300, revalidate: seconds, expire: seconds + 3600 });
  } else cacheLife("max");
  return newest(rows.filter((r) => r.publishAt.getTime() <= now).map((r) => ({ ...r.data, updatedAt: r.updatedAt.toISOString() })));
}

export const getPost = async (slug: string) => (await getPosts()).find((p) => p.slug === slug) ?? null;

async function allFaqs() {
  "use cache";
  cacheLife("max");
  cacheTag("faqs");
  if (buildingWithoutDb) return starterFaqs;
  return (await (await getDb()).query.contentFaqs.findMany({ where: (t, { eq }) => eq(t.published, true), orderBy: (t, { asc }) => asc(t.sort) })).map((r) => r.data);
}
export async function getFaqs() {
  const [site, faqs] = await Promise.all([getSite(), allFaqs()]);
  return faqs.filter((f) => site.has80G || !f.needs80G);
}

export async function getActivePoll() {
  "use cache";
  cacheLife("max");
  cacheTag("polls");
  if (buildingWithoutDb) return activePoll;
  const row = await (await getDb()).query.contentPolls.findFirst({ where: (t, { eq }) => eq(t.status, "open"), orderBy: (t, { desc }) => desc(t.createdAt) });
  return row?.data ?? null;
}

/**
 * Pages to build ahead of time. `next dev` asks for them from a second process, and the local database allows
 * only one, so development uses the starter files. Other addresses still work: they are rendered when opened.
 */
export async function staticSlugs(kind: "events" | "posts") {
  const list = process.env.NODE_ENV === "development" ? (kind === "events" ? starterEvents.filter((e) => e.status === "upcoming" || e.status === "completed") : starterPosts) : await (kind === "events" ? getEvents() : getPosts());
  // Next.js needs at least one address to build the page template with.
  return list.length ? list.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}
