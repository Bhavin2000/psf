"use server";

import { randomUUID } from "node:crypto";
import { and, count, eq, notInArray, sql } from "drizzle-orm";
import { after } from "next/server";
import { pick } from "@/content/types";
import { track } from "../analytics/ingest";
import { getUser } from "../auth";
import { getActivePoll, getEvent } from "../content";
import { getDb } from "../db";
import { celebrationRequests, contactMessages, itemPledges, pollVotes, user as users, volunteerSignups } from "../db/schema";
import { sendNote } from "../email";
import { remainingFor } from "../event-stats";
import { pollOpen, pollResult } from "../polls";
import { allow } from "../rate-limit";
import type { ActionResult, PollResult } from "../types";
import { celebrateSchema, contactSchema, fieldErrors, pledgeSchema, volunteerSchema, type CelebrateInput, type ContactInput, type PledgeInput, type VolunteerInput } from "../validation";

const invalid = (e: Parameters<typeof fieldErrors>[0]): ActionResult<never> => ({ ok: false, error: "invalid", fields: fieldErrors(e) });
const note = (...args: Parameters<typeof sendNote>) => after(() => sendNote(...args).catch((e) => console.error("Email failed", e)));
/** Two people taking the last spot at once queue here instead of both getting it. */
const lock = (slug: string) => sql`select pg_advisory_xact_lock(hashtext(${slug}))`;

export async function pledgeItems(input: PledgeInput): Promise<ActionResult> {
  if (!(await allow("pledge", 6))) return { ok: false, error: "tooMany" };
  const p = pledgeSchema.safeParse(input);
  if (!p.success) return invalid(p.error);
  const d = p.data;
  const event = await getEvent(d.eventSlug);
  if (event?.status !== "upcoming") return { ok: false, error: "eventClosed" };
  const user = await getUser();
  const email = user?.email ?? d.email;

  const saved = await (await getDb()).transaction(async (tx) => {
    await tx.execute(lock(event.slug));
    const left = await remainingFor(tx, event, d.items.map((i) => i.key));
    if (d.items.some((i) => i.qty > (left.get(i.key) ?? 0))) return false;
    const groupId = randomUUID();
    await tx.insert(itemPledges).values(d.items.map((i) => ({
      groupId, userId: user?.id ?? null, name: d.name, email, phone: d.phone, eventSlug: event.slug, itemKey: i.key, qty: i.qty,
      mode: d.mode, pickupAddress: d.mode === "pickup" ? d.pickupAddress : null, display: d.display,
    })));
    if (user && !user.phone) await tx.update(users).set({ phone: d.phone }).where(eq(users.id, user.id));
    return true;
  });
  if (!saved) return { ok: false, error: "itemsTooMany" };
  const names = d.items.map((i) => `${i.qty} ${pick(event.items!.find((x) => x.key === i.key)!.name, d.lang)}`).join(", ");
  await track("pledge_submit", { path: `/events/${event.slug}`, eventSlug: event.slug, locale: d.lang, userId: user?.id, props: { mode: d.mode } });
  note(email, d.lang, "pledge", { name: d.name.split(" ")[0], detail: `${pick(event.title, d.lang)}: ${names}` });
  return { ok: true };
}

export async function joinAsVolunteer(input: VolunteerInput): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  const p = volunteerSchema.safeParse(input);
  if (!p.success) return invalid(p.error);
  const d = p.data;
  const event = await getEvent(d.eventSlug);
  if (event?.status !== "upcoming" || !event.volunteerSpots) return { ok: false, error: "eventClosed" };

  const joined = await (await getDb()).transaction(async (tx) => {
    await tx.execute(lock(event.slug));
    const taken = and(eq(volunteerSignups.eventSlug, event.slug), notInArray(volunteerSignups.status, ["cancelled", "no_show"]));
    const [[{ n }], mine] = [await tx.select({ n: count() }).from(volunteerSignups).where(taken), await tx.select().from(volunteerSignups).where(and(taken, eq(volunteerSignups.userId, user.id)))];
    if (!mine.length && event.offline.volunteers + n >= event.volunteerSpots!) return false;
    const values = { roles: d.roles, shift: d.shift, display: d.display, status: "joined" as const };
    // Joining again just updates the choices.
    await tx.insert(volunteerSignups).values({ userId: user.id, eventSlug: event.slug, ...values })
      .onConflictDoUpdate({ target: [volunteerSignups.userId, volunteerSignups.eventSlug], set: values });
    return true;
  });
  if (!joined) return { ok: false, error: "full" };
  await track("volunteer_join", { path: `/events/${event.slug}`, eventSlug: event.slug, locale: d.lang, userId: user.id, props: { shift: d.shift } });
  note(user.email, d.lang, "volunteer", { name: user.name.split(" ")[0], detail: `${pick(event.title, d.lang)} · ${event.date} · ${event.venue ?? event.place}` });
  return { ok: true };
}

export async function requestCelebration(input: CelebrateInput): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  if (!(await allow("celebrate", 5, 600))) return { ok: false, error: "tooMany" };
  const p = celebrateSchema.safeParse(input);
  if (!p.success) return invalid(p.error);
  const { lang, ...d } = p.data;
  if (Date.parse(`${d.date}T23:59:59+05:30`) < Date.now()) return { ok: false, error: "invalid", fields: { date: "datePast" } };
  await (await getDb()).insert(celebrationRequests).values({ ...d, userId: user.id });
  await track("celebrate_request", { path: "/celebrate", locale: lang, userId: user.id, props: { occasion: d.occasion } });
  note(user.email, lang, "celebrate", { name: user.name.split(" ")[0], detail: `${d.forWhom} · ${d.date}` });
  return { ok: true };
}

export async function castVote(pollId: string, optionKey: string): Promise<ActionResult<{ result: PollResult }>> {
  const user = await getUser();
  if (!user) return { ok: false, error: "login" };
  const poll = await getActivePoll();
  if (poll?.id !== pollId || !poll.options.some((o) => o.key === optionKey)) return { ok: false, error: "generic" };
  if (!pollOpen(poll.closesOn)) return { ok: false, error: "pollClosed" };
  // The primary key (poll, user) allows one vote per person.
  await (await getDb()).insert(pollVotes).values({ pollId, userId: user.id, optionKey }).onConflictDoNothing();
  await track("poll_vote", { path: "/events", locale: "en", userId: user.id });
  return { ok: true, result: (await pollResult(pollId, user.id))! };
}

export async function sendVolunteerInterest(input: ContactInput): Promise<ActionResult> {
  if (!(await allow("contact", 5, 600))) return { ok: false, error: "tooMany" };
  const p = contactSchema.safeParse(input);
  if (!p.success) return invalid(p.error);
  await (await getDb()).insert(contactMessages).values({ topic: "volunteer", ...p.data });
  return { ok: true };
}
