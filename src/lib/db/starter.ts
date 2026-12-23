import "server-only";
import { activePoll, events } from "@/content/events";
import { faqs } from "@/content/faqs";
import { posts } from "@/content/posts";
import { defaultSite } from "@/config/site";
import type { Db } from "./index";
import { contentEvents, contentFaqs, contentPolls, contentPosts, settings } from "./schema";

/** Fills an empty database from src/content. Does nothing once there is any content or saved settings. */
export async function importStarterContent(db: Db) {
  if ((await db.select({ k: settings.key }).from(settings).limit(1)).length) return false;
  await db.transaction(async (tx) => {
    await tx.insert(settings).values({ key: "site", value: defaultSite });
    if (events.length) await tx.insert(contentEvents).values(events.map((e) => ({ slug: e.slug, status: e.status, date: e.date, data: e })));
    await tx.insert(contentPosts).values(posts.map((p) => ({ slug: p.slug, status: "published" as const, publishAt: new Date(`${p.date}T00:00:00+05:30`), data: p })));
    await tx.insert(contentFaqs).values(faqs.map((f, sort) => ({ sort, data: f })));
    if (activePoll) await tx.insert(contentPolls).values({ id: activePoll.id, status: "open", data: activePoll });
  });
  return true;
}
