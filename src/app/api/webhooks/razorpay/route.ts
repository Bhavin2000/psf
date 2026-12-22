import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { donations, webhookEvents } from "@/lib/db/schema";
import { getSite } from "@/lib/site";
import { afterPaid, markPaidIn } from "@/lib/donations";
import { validWebhook, type RazorpayPayment } from "@/lib/razorpay";

export async function POST(req: Request) {
  // The signature covers the exact bytes, so read the raw text before parsing.
  const raw = await req.text();
  if (!validWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(raw) as { event: string; payload: { payment?: { entity: RazorpayPayment } } };
  const eventId = req.headers.get("x-razorpay-event-id");
  const pay = event.payload.payment?.entity;
  if (!eventId || !pay?.order_id) return new Response("Ignored");

  const [db, { has80G }] = await Promise.all([getDb(), getSite()]);
  // Recording the event and acting on it succeed or fail together. A failure returns 500 and Razorpay retries.
  const paid = await db.transaction(async (tx) => {
    const [fresh] = await tx.insert(webhookEvents).values({ id: eventId, type: event.event, payload: event }).onConflictDoNothing().returning();
    if (!fresh) return null;
    const [ours] = await tx.select({ id: donations.id }).from(donations).where(eq(donations.rzpOrderId, pay.order_id));
    if (!ours) return null;
    if (event.event === "payment.captured") return markPaidIn(tx, { orderId: pay.order_id, paymentId: pay.id, method: pay.method, amountPaise: pay.amount }, has80G);
    if (event.event === "payment.failed") await tx.update(donations).set({ status: "failed" }).where(and(eq(donations.id, ours.id), eq(donations.status, "created")));
    if (event.event === "refund.processed" && (pay.amount_refunded ?? 0) >= pay.amount) await tx.update(donations).set({ status: "refunded" }).where(eq(donations.id, ours.id));
    return null;
  });
  if (paid) await afterPaid(paid);
  return new Response("OK");
}
