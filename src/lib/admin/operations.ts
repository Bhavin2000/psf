"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { after } from "next/server";
import type { NgoEvent } from "@/content/types";
import { audit } from "../audit";
import { getDb } from "../db";
import { celebrationRequests, contactMessages, contentEvents, donations, itemPledges, submissions, user as users, volunteerSignups } from "../db/schema";
import { emailReceipt } from "../donations";
import { sendCelebrationUpdate } from "../email";
import { publish } from "../publish";
import { atLeast, requireRole } from "../staff";
import type { Saved } from "./content";

const no = (error: string): Saved => ({ ok: false, error });
const ok: Saved = { ok: true };

/** Volunteers may take in drop-offs and their own pickups; editors may take in anything. */
export async function receivePledge(id: string, qty: number): Promise<Saved> {
  const user = await requireRole("volunteer");
  const db = await getDb();
  const [p] = await db.select().from(itemPledges).where(eq(itemPledges.id, id));
  if (!p || p.status === "cancelled") return no("This pledge was cancelled.");
  if (!atLeast(user.role, "editor") && p.mode === "pickup" && p.assignedTo !== user.id) return no("This pickup is assigned to someone else.");
  if (!Number.isInteger(qty) || qty < 0 || qty > p.qty) return no(`Enter a number from 0 to ${p.qty}.`);
  const status = qty === 0 ? "pledged" : qty < p.qty ? "partly_received" : "received";
  await db.update(itemPledges).set({ qtyReceived: qty, status }).where(eq(itemPledges.id, id));
  await audit(user, { action: "received", entity: "pledge", id, before: { qty: p.qtyReceived }, after: { qty } });
  refresh();
  return ok;
}

export async function cancelPledge(groupId: string): Promise<Saved> {
  const user = await requireRole("editor");
  await (await getDb()).update(itemPledges).set({ status: "cancelled" }).where(and(eq(itemPledges.groupId, groupId), eq(itemPledges.qtyReceived, 0)));
  await audit(user, { action: "cancel", entity: "pledge", id: groupId });
  refresh();
  return ok;
}

export async function assignPickup(groupId: string, userId: string): Promise<Saved> {
  const user = await requireRole("editor");
  const db = await getDb();
  if (userId) {
    const [who] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId));
    if (!atLeast(who?.role, "volunteer")) return no("Pick someone with the volunteer role.");
  }
  await db.update(itemPledges).set({ assignedTo: userId || null }).where(eq(itemPledges.groupId, groupId));
  await audit(user, { action: "assign", entity: "pledge", id: groupId, after: { userId } });
  refresh();
  return ok;
}

export async function setAttendance(id: string, status: "joined" | "confirmed" | "attended" | "no_show" | "cancelled"): Promise<Saved> {
  const user = await requireRole("volunteer");
  if (!["joined", "confirmed", "attended", "no_show", "cancelled"].includes(status)) return no("Unknown status.");
  if (!atLeast(user.role, "editor") && !["joined", "attended", "no_show"].includes(status)) return no("Only editors can do this.");
  await (await getDb()).update(volunteerSignups).set({ status }).where(eq(volunteerSignups.id, id));
  await audit(user, { action: status, entity: "volunteer", id });
  refresh();
  return ok;
}

export async function setMessageHandled(id: string, handled: boolean): Promise<Saved> {
  const user = await requireRole("editor");
  await (await getDb()).update(contactMessages).set({ handled }).where(eq(contactMessages.id, id));
  await audit(user, { action: handled ? "handled" : "reopened", entity: "message", id });
  refresh();
  return ok;
}

type RequestStatus = (typeof celebrationRequests.$inferSelect)["status"];

export async function updateCelebration(id: string, status: RequestStatus, adminNote: string): Promise<Saved> {
  const user = await requireRole("editor");
  if (!["submitted", "in_review", "in_poll", "approved", "declined", "done"].includes(status)) return no("Unknown status.");
  const db = await getDb();
  const [old] = await db.select().from(celebrationRequests).where(eq(celebrationRequests.id, id));
  if (!old) return no("This request no longer exists.");
  await db.update(celebrationRequests).set({ status, adminNote: adminNote.trim().slice(0, 1000) || null }).where(eq(celebrationRequests.id, id));
  await audit(user, { action: status, entity: "celebration", id, before: { status: old.status, note: old.adminNote }, after: { status, note: adminNote } });
  if (old.status !== status && (status === "approved" || status === "declined" || status === "in_poll")) {
    const [who] = await db.select().from(users).where(eq(users.id, old.userId));
    if (who) after(() => sendCelebrationUpdate(who.email, { name: who.name.split(" ")[0], status, note: adminNote.trim() }).catch((e) => console.error("Email failed", e)));
  }
  refresh();
  return ok;
}

/** Starts a draft drive with everything the request already says. */
export async function eventFromCelebration(id: string): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const user = await requireRole("editor");
  const db = await getDb();
  const [r] = await db.select().from(celebrationRequests).where(eq(celebrationRequests.id, id));
  if (!r) return { ok: false, error: "This request no longer exists." };
  if (r.eventSlug) return { ok: true, slug: r.eventSlug };
  const cause = { food: "Food Kit Drive", school: "School Kit Drive", warm: "Blanket & Clothes Drive", vote: "Drive" }[r.cause] ?? "Drive";
  const slug = `celebration-${r.date}-${id.slice(0, 4)}`;
  const data: NgoEvent = {
    slug, status: "draft", title: { en: `${r.forWhom}: ${cause}`.slice(0, 120) }, date: r.date, place: r.area ?? "", summary: { en: "" }, story: { en: r.message ?? "" }, peopleHelped: 0, audience: { en: "" },
    cover: null, coverAlt: `${cause} photo`, photos: [], bills: [], expenses: [], goal: 10000, startTime: "09:00", endTime: "12:00", roles: ["pack", "hand"], volunteerSpots: 0, items: [],
    offline: { raised: 0, donors: 0, volunteers: 0, itemGivers: 0, people: { donors: [], volunteers: [], items: [] } },
  };
  await db.transaction(async (tx) => {
    await tx.insert(contentEvents).values({ slug, status: "draft", date: r.date, data });
    await tx.update(celebrationRequests).set({ eventSlug: slug }).where(eq(celebrationRequests.id, id));
    await audit(user, { action: "create", entity: "event", id: slug, after: data }, tx);
  });
  return { ok: true, slug };
}

export async function resendReceipt(id: string): Promise<Saved> {
  const user = await requireRole("admin");
  const [d] = await (await getDb()).select().from(donations).where(eq(donations.id, id));
  if (d?.status !== "paid") return no("Only paid donations have a receipt.");
  await emailReceipt(d);
  await audit(user, { action: "resend receipt", entity: "donation", id });
  return ok;
}

/** From /field: waits for an editor before anything shows on the site. */
export async function submitFromField(input: { eventSlug: string; kind: "photo" | "bill"; url: string; note: string; amount: number | null }): Promise<Saved> {
  const user = await requireRole("volunteer");
  const db = await getDb();
  if (!(await db.query.contentEvents.findFirst({ where: eq(contentEvents.slug, input.eventSlug) }))) return no("Pick a drive.");
  if (!["photo", "bill"].includes(input.kind) || !/^(\/api\/media\/|https:\/\/)[\w./:-]+$/.test(input.url)) return no("Add a photo first.");
  const amount = input.kind === "bill" ? input.amount : null;
  if (input.kind === "bill" && (!amount || !Number.isInteger(amount) || amount < 1)) return no("Enter the bill amount in whole rupees.");
  await db.insert(submissions).values({ eventSlug: input.eventSlug, kind: input.kind, url: input.url, note: input.note.trim().slice(0, 200) || null, amount, userId: user.id });
  refresh();
  return ok;
}

export async function decideSubmission(id: string, approve: boolean): Promise<Saved> {
  const user = await requireRole("editor");
  const result = await (await getDb()).transaction(async (tx) => {
    const [s] = await tx.select().from(submissions).where(eq(submissions.id, id)).for("update");
    if (s?.status !== "pending") return "Someone already decided this one.";
    await tx.update(submissions).set({ status: approve ? "approved" : "rejected", decidedBy: user.id }).where(eq(submissions.id, id));
    if (approve) {
      const [e] = await tx.select().from(contentEvents).where(eq(contentEvents.slug, s.eventSlug)).for("update");
      if (!e) return "This drive no longer exists.";
      const data: NgoEvent = s.kind === "photo"
        ? { ...e.data, photos: [...e.data.photos.filter(Boolean), s.url], cover: e.data.cover ?? s.url }
        : { ...e.data, bills: [...e.data.bills.filter(Boolean), s.url], expenses: [...e.data.expenses, { label: { en: s.note || "Bill" }, amount: s.amount ?? 0 }] };
      await tx.update(contentEvents).set({ data, updatedAt: new Date() }).where(eq(contentEvents.slug, s.eventSlug));
      await audit(user, { action: `approve ${s.kind}`, entity: "event", id: s.eventSlug, before: e.data, after: data }, tx);
    } else await audit(user, { action: `reject ${s.kind}`, entity: "submission", id }, tx);
    return null;
  });
  if (result) return no(result);
  if (approve) publish("events");
  refresh();
  return ok;
}
