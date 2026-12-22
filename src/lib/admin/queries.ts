import "server-only";
import { asc, desc, inArray } from "drizzle-orm";
import { getDb } from "../db";
import { contentEvents, user } from "../db/schema";

export async function eventOptions(): Promise<[string, string][]> {
  return (await (await getDb()).select().from(contentEvents).orderBy(desc(contentEvents.date))).map((r) => [r.slug, r.data.title.en]);
}
/** Slug → { title, items } for tables that only store the slug. */
export async function eventMap() {
  return new Map((await (await getDb()).select().from(contentEvents)).map((r) => [r.slug, r.data]));
}
export async function fieldTeam(): Promise<[string, string][]> {
  return (await (await getDb()).select().from(user).where(inArray(user.role, ["volunteer", "editor", "admin"])).orderBy(asc(user.name))).map((u) => [u.id, u.name || u.email]);
}
