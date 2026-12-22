import "server-only";
import { timingSafeEqual } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { config } from "@/config/site";
import { getSite } from "@/lib/site";
import { after } from "next/server";
import { pick } from "@/content/types";
import { amountBand, track } from "./analytics/ingest";
import { getAnyEvent } from "./content";
import { getDb, type Db } from "./db";
import { donations, receiptCounters } from "./db/schema";
import { sendReceipt } from "./email";
import { financialYear, rupees } from "./format";

export type Donation = typeof donations.$inferSelect;
export const donationNo = (d: Donation) => `DN-${financialYear(d.createdAt).slice(0, 4)}-${String(d.number).padStart(4, "0")}`;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type Paid = { orderId: string; paymentId: string; method: string; amountPaise: number };

/**
 * The only code that marks a donation paid. Safe to call twice for the same payment
 * (Checkout and the webhook both do): the second call finds it paid and returns null.
 */
export async function markPaid(p: Paid): Promise<Donation | null> {
  const { has80G } = await getSite();
  return (await getDb()).transaction((tx) => markPaidIn(tx, p, has80G));
}

/** For callers with their own transaction. Read `has80G` before opening it: getSite() may need the database too. */
export async function markPaidIn(tx: Tx, p: Paid, has80G: boolean): Promise<Donation | null> {
  const [d] = await tx.select().from(donations).where(eq(donations.rzpOrderId, p.orderId)).for("update");
  if (!d) throw new Error(`No donation for order ${p.orderId}`);
  if (d.status === "paid" || d.status === "refunded") return null;
  if (d.amountPaise !== p.amountPaise) throw new Error(`Amount mismatch on ${d.id}`);

  const paidAt = new Date();
  let receiptNo = `TEST-${d.id.slice(0, 8).toUpperCase()}`;
  if (!d.isTest) {
    const fy = financialYear(paidAt);
    const [c] = await tx.insert(receiptCounters).values({ fy, lastNo: 1 })
      .onConflictDoUpdate({ target: receiptCounters.fy, set: { lastNo: sql`${receiptCounters.lastNo} + 1` } }).returning();
    receiptNo = `${has80G ? "80G" : "R"}/${fy}/${String(c.lastNo).padStart(5, "0")}`;
  }
  const [paid] = await tx.update(donations).set({ status: "paid", rzpPaymentId: p.paymentId, method: p.method, paidAt, receiptNo }).where(eq(donations.id, d.id)).returning();
  return paid;
}

/** What follows a confirmed payment. Used by Checkout, the webhook and the test payment. */
export async function afterPaid(d: Donation) {
  await track("donate_success", { path: "/donate", eventSlug: d.eventSlug, locale: d.lang, userId: d.anonId ? d.userId : null, anonId: d.anonId, props: { band: amountBand(d.amountPaise / 100) } });
  after(() => emailReceipt(d));
}

export async function emailReceipt(d: Donation) {
  try {
    const { receiptPdf } = await import("./receipt-pdf");
    const event = d.eventSlug ? await getAnyEvent(d.eventSlug) : null;
    await sendReceipt(d.donorEmail, d.lang, {
      name: d.donorName.split(" ")[0],
      amount: rupees(d.amountPaise / 100),
      drive: event ? pick(event.title, d.lang) : "General fund",
      trackUrl: `${config.url}/${d.lang}/track/${d.id}?token=${d.trackToken}`,
      filename: `receipt-${donationNo(d)}.pdf`,
      pdf: await receiptPdf([d]),
    });
  } catch (e) {
    // The payment is already saved; the donor can still download the receipt.
    console.error("Receipt email failed for", d.id, e);
  }
}

/** A donation, if this visitor may see it: its owner, an admin, or anyone holding its private link. */
export async function getDonationFor(id: string, viewer: { userId?: string; token?: string; admin?: boolean }) {
  if (!UUID.test(id)) return null;
  const [d] = await (await getDb()).select().from(donations).where(eq(donations.id, id));
  if (!d) return null;
  if (viewer.admin || (viewer.userId && d.userId === viewer.userId)) return d;
  const a = Buffer.from(viewer.token ?? ""), b = Buffer.from(d.trackToken);
  return a.length === b.length && timingSafeEqual(a, b) ? d : null;
}

export async function listDonations(userId: string) {
  return (await getDb()).select().from(donations).where(and(eq(donations.userId, userId), eq(donations.status, "paid"))).orderBy(desc(donations.paidAt));
}
