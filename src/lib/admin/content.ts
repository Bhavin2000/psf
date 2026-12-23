"use server";

import { eq } from "drizzle-orm";
import type { Site } from "@/config/site";
import type { PollContent } from "@/content/events";
import type { Faq } from "@/content/faqs";
import type { Post } from "@/content/posts";
import type { NgoEvent } from "@/content/types";
import { audit } from "../audit";
import { eventSchema, faqSchema, firstError, pollSchema, postSchema, siteSchema } from "../content-schema";
import { getDb } from "../db";
import { auditLog, contentEvents, contentFaqs, contentPolls, contentPosts, donations, itemPledges, settings, submissions, volunteerSignups } from "../db/schema";
import { publish } from "../publish";
import { requireRole } from "../staff";

/** `version` is set for events: send it back with the next save. */
export type Saved = { ok: true; version?: string } | { ok: false; error: string };
const no = (error: string): Saved => ({ ok: false, error });

/** `seen` is the version the editor started from. Without it, a bill approved meanwhile would be overwritten. */
export async function saveEvent(input: NgoEvent, isNew: boolean, seen?: string): Promise<Saved> {
  const user = await requireRole("editor");
  const p = eventSchema.safeParse(input);
  if (!p.success) return no(firstError(p.error));
  const data = p.data as NgoEvent;
  const updatedAt = new Date();
  const problem = await (await getDb()).transaction(async (tx) => {
    const [old] = await tx.select().from(contentEvents).where(eq(contentEvents.slug, data.slug)).for("update");
    if (!!old === isNew) return isNew ? "An event with this address already exists. Change the address." : "This event no longer exists.";
    if (old && seen && old.updatedAt.toISOString() !== seen) return "Someone changed this event while you were editing, for example by approving a bill. Copy your changes, reload the page and add them again.";
    const values = { status: data.status, date: data.date, data, updatedAt };
    if (old) await tx.update(contentEvents).set(values).where(eq(contentEvents.slug, data.slug));
    else await tx.insert(contentEvents).values({ slug: data.slug, ...values });
    await audit(user, { action: old ? "update" : "create", entity: "event", id: data.slug, before: old?.data, after: data }, tx);
    return null;
  });
  if (problem) return no(problem);
  publish("events");
  return { ok: true, version: updatedAt.toISOString() };
}

/** Only for drives nobody has touched. Anything with donations or people is cancelled instead, so records stay whole. */
export async function deleteEvent(slug: string): Promise<Saved> {
  const user = await requireRole("editor");
  const db = await getDb();
  const used = await Promise.all([donations, itemPledges, volunteerSignups, submissions].map((t) => db.select({ id: t.id }).from(t).where(eq(t.eventSlug, slug)).limit(1)));
  if (used.some((r) => r.length)) return no("People have already given to or joined this drive, so it can't be deleted. Set its status to Cancelled instead.");
  const [old] = await db.delete(contentEvents).where(eq(contentEvents.slug, slug)).returning();
  if (old) await audit(user, { action: "delete", entity: "event", id: slug, before: old.data });
  publish("events");
  return { ok: true };
}

export async function savePost(input: Post, status: "draft" | "published", publishAt: string, isNew: boolean): Promise<Saved> {
  const user = await requireRole("editor");
  const p = postSchema.safeParse(input);
  if (!p.success) return no(firstError(p.error));
  const at = new Date(publishAt);
  if (Number.isNaN(at.getTime())) return no("Pick when to publish");
  const data = p.data as Post;
  const done = await (await getDb()).transaction(async (tx) => {
    const [old] = await tx.select().from(contentPosts).where(eq(contentPosts.slug, data.slug)).for("update");
    if (!!old === isNew) return false;
    const values = { status, publishAt: at, data, updatedAt: new Date() };
    if (old) await tx.update(contentPosts).set(values).where(eq(contentPosts.slug, data.slug));
    else await tx.insert(contentPosts).values({ slug: data.slug, ...values });
    await audit(user, { action: old ? "update" : "create", entity: "post", id: data.slug, before: old?.data, after: data }, tx);
    return true;
  });
  if (!done) return no(isNew ? "A story with this address already exists. Change the address." : "This story no longer exists.");
  publish("posts", data.slug);
  return { ok: true };
}

export async function deletePost(slug: string): Promise<Saved> {
  const user = await requireRole("editor");
  const [old] = await (await getDb()).delete(contentPosts).where(eq(contentPosts.slug, slug)).returning();
  if (old) await audit(user, { action: "delete", entity: "post", id: slug, before: old.data });
  publish("posts", slug);
  return { ok: true };
}

/** Saves the whole list in its new order. */
export async function saveFaqs(input: { data: Faq; published: boolean }[]): Promise<Saved> {
  const user = await requireRole("editor");
  const rows: { data: Faq; published: boolean; sort: number }[] = [];
  for (const [i, f] of input.slice(0, 200).entries()) {
    const p = faqSchema.safeParse(f.data);
    if (!p.success) return no(`Question ${i + 1}: ${firstError(p.error)}`);
    rows.push({ data: p.data as Faq, published: !!f.published, sort: i });
  }
  await (await getDb()).transaction(async (tx) => {
    const before = await tx.delete(contentFaqs).returning();
    if (rows.length) await tx.insert(contentFaqs).values(rows);
    await audit(user, { action: "update", entity: "faq", id: "all", before: before.sort((a, b) => a.sort - b.sort).map(({ data, published }) => ({ data, published })), after: rows.map(({ data, published }) => ({ data, published })) }, tx);
  });
  publish("faqs");
  return { ok: true };
}

export async function saveSite(input: Site): Promise<Saved> {
  const user = await requireRole("editor");
  const p = siteSchema.safeParse(input);
  if (!p.success) return no(firstError(p.error));
  await (await getDb()).transaction(async (tx) => {
    const [old] = await tx.select().from(settings).where(eq(settings.key, "site")).for("update");
    await tx.insert(settings).values({ key: "site", value: p.data }).onConflictDoUpdate({ target: settings.key, set: { value: p.data, updatedAt: new Date() } });
    await audit(user, { action: "update", entity: "settings", id: "site", before: old?.value, after: p.data }, tx);
  });
  publish("site");
  return { ok: true };
}

export async function savePoll(input: PollContent, isNew: boolean, celebrationId?: string): Promise<Saved> {
  const user = await requireRole("editor");
  const p = pollSchema.safeParse(input);
  if (!p.success) return no(firstError(p.error));
  const data = p.data as PollContent;
  const done = await (await getDb()).transaction(async (tx) => {
    const [old] = await tx.select().from(contentPolls).where(eq(contentPolls.id, data.id)).for("update");
    if (!!old === isNew) return false;
    if (isNew) {
      // The site shows one poll at a time.
      await tx.update(contentPolls).set({ status: "closed" }).where(eq(contentPolls.status, "open"));
      await tx.insert(contentPolls).values({ id: data.id, status: "open", data, celebrationId: celebrationId || null });
    } else await tx.update(contentPolls).set({ data }).where(eq(contentPolls.id, data.id));
    await audit(user, { action: old ? "update" : "create", entity: "poll", id: data.id, before: old?.data, after: data }, tx);
    return true;
  });
  if (!done) return no("A poll with this address already exists. Change the address.");
  publish("polls");
  return { ok: true };
}

export async function setPollOpen(id: string, open: boolean): Promise<Saved> {
  const user = await requireRole("editor");
  await (await getDb()).transaction(async (tx) => {
    if (open) await tx.update(contentPolls).set({ status: "closed" }).where(eq(contentPolls.status, "open"));
    await tx.update(contentPolls).set({ status: open ? "open" : "closed" }).where(eq(contentPolls.id, id));
    await audit(user, { action: open ? "open" : "close", entity: "poll", id }, tx);
  });
  publish("polls");
  return { ok: true };
}

/** Puts back the version from before a change. This is itself recorded, so it can be undone too. */
export async function restoreVersion(auditId: number): Promise<Saved> {
  await requireRole("admin");
  const [row] = await (await getDb()).select().from(auditLog).where(eq(auditLog.id, auditId));
  if (!row?.before) return no("There is no earlier version to go back to.");
  const db = await getDb();
  if (row.entity === "event") return saveEvent(row.before as NgoEvent, !(await db.query.contentEvents.findFirst({ where: eq(contentEvents.slug, row.entityId) })));
  if (row.entity === "post") {
    const now = await db.query.contentPosts.findFirst({ where: eq(contentPosts.slug, row.entityId) });
    return savePost(row.before as Post, now?.status ?? "draft", (now?.publishAt ?? new Date()).toISOString(), !now);
  }
  if (row.entity === "faq") return saveFaqs(row.before as { data: Faq; published: boolean }[]);
  if (row.entity === "settings") return saveSite(row.before as Site);
  return no("This kind of change can't be restored.");
}

/** The "Clear all caches" button. Saving does this by itself for what changed; this is for when something still looks old. */
export async function clearCaches(): Promise<Saved> {
  const user = await requireRole("editor");
  for (const kind of ["events", "posts", "faqs", "polls", "site"] as const) publish(kind);
  await audit(user, { action: "clear", entity: "caches", id: "all" });
  return { ok: true };
}
