"use server";

import { and, count, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { consentedVisitor } from "../analytics/ingest";
import { forgetVisitor } from "../analytics/rollup";
import { getAuth, getUser } from "../auth";
import { getDb } from "../db";
import { account, donations, itemPledges, user as users, volunteerSignups } from "../db/schema";
import type { ActionResult } from "../types";
import { display as displaySchema, fieldErrors, profileSchema } from "../validation";

/** Switches how someone appears everywhere, including on past drives. */
export async function setDisplay(value: "name" | "anonymous"): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  const display = displaySchema.parse(value);
  await (await getDb()).transaction(async (tx) => {
    await tx.update(users).set({ display }).where(eq(users.id, user.id));
    await tx.update(donations).set({ display }).where(eq(donations.userId, user.id));
    await tx.update(itemPledges).set({ display }).where(eq(itemPledges.userId, user.id));
    await tx.update(volunteerSignups).set({ display }).where(eq(volunteerSignups.userId, user.id));
  });
  refresh();
  return { ok: true };
}

export async function saveProfile(input: { name: string; city: string; phone: string }): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  const p = profileSchema.safeParse(input);
  if (!p.success) return { ok: false, error: "invalid", fields: fieldErrors(p.error) };
  const db = await getDb();
  await db.update(users).set({ name: p.data.name, city: p.data.city ?? null, phone: p.data.phone ?? null, updatedAt: new Date() }).where(eq(users.id, user.id));
  if (p.data.city) await db.update(donations).set({ city: p.data.city }).where(eq(donations.userId, user.id));
  refresh();
  return { ok: true };
}

/** A first password, for people who only ever used email codes. Anyone who has one must enter it to change it. */
export async function savePassword({ next }: { next: string }): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  if (next.length < 8) return { ok: false, error: "invalid", fields: { next: "password" } };
  if (await hasPassword(user.id)) return { ok: false, error: "invalid", fields: { current: "wrongPassword" } };
  await (await getAuth()).api.setPassword({ headers: await headers(), body: { newPassword: next } });
  return { ok: true };
}

async function hasPassword(userId: string) {
  const [r] = await (await getDb()).select({ n: count() }).from(account).where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
  return r.n > 0;
}

/** What the pop-up needs right after someone signs in. */
export async function welcomeInfo() {
  const user = await getUser();
  if (!user) return null;
  const [r] = await (await getDb()).select({ n: count() }).from(donations).where(and(eq(donations.userId, user.id), eq(donations.status, "paid")));
  return { name: user.name, city: user.city ?? "", donations: r.n, hasPassword: await hasPassword(user.id) };
}

/** Deletes the visit history of this account and this browser. */
export async function forgetMyVisits(): Promise<ActionResult> {
  const [user, anonId] = await Promise.all([getUser(), consentedVisitor()]);
  await forgetVisitor(user?.id ?? null, anonId);
  return { ok: true };
}
