import { randomBytes, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getSite } from "@/lib/site";
import { amountBand, consentedVisitor, track } from "@/lib/analytics/ingest";
import { getUser } from "@/lib/auth";
import { getEvent } from "@/lib/content";
import { getDb } from "@/lib/db";
import { donations } from "@/lib/db/schema";
import { paymentsMode, razorpay } from "@/lib/env";
import { allow } from "@/lib/rate-limit";
import { createOrder } from "@/lib/razorpay";
import { donationSchema, fieldErrors } from "@/lib/validation";

export async function POST(req: Request) {
  const site = await getSite();
  if (paymentsMode === "off") return NextResponse.json({ error: "paymentsOff" }, { status: 503 });
  if (!(await allow("order", 10))) return NextResponse.json({ error: "tooMany" }, { status: 429 });

  const parsed = donationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid", fields: fieldErrors(parsed.error) }, { status: 400 });
  const input = parsed.data;
  if (input.eventSlug && (await getEvent(input.eventSlug))?.status !== "upcoming") return NextResponse.json({ error: "eventClosed" }, { status: 400 });

  const user = await getUser();
  const db = await getDb();
  const id = randomUUID();
  const test = paymentsMode === "test";
  const [d] = await db.insert(donations).values({
    id,
    // Someone signed in with a verified email owns the donation straight away.
    userId: user && user.email === input.email ? user.id : null,
    donorName: input.name,
    donorEmail: input.email,
    phone: input.phone,
    amountPaise: input.amount * 100,
    eventSlug: input.eventSlug,
    display: input.display,
    city: user?.city ?? null,
    message: input.message,
    pan: site.has80G ? input.pan : null,
    address: input.address,
    lang: input.lang,
    anonId: await consentedVisitor(),
    trackToken: randomBytes(24).toString("base64url"),
    isTest: test || razorpay.keyId.startsWith("rzp_test_"),
    rzpOrderId: test ? `test_${id}` : null,
  }).returning();

  let orderId = d.rzpOrderId!;
  if (!test) {
    try {
      orderId = (await createOrder(d.amountPaise, d.id, { donation: d.id, event: d.eventSlug ?? "general" })).id;
      await db.update(donations).set({ rzpOrderId: orderId }).where(eq(donations.id, d.id));
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: "paymentStart" }, { status: 502 });
    }
  }
  await track("donate_start", { path: "/donate", eventSlug: d.eventSlug, locale: d.lang, userId: user?.id, props: { band: amountBand(input.amount) } });
  return NextResponse.json({ mode: paymentsMode, id: d.id, token: d.trackToken, orderId, amountPaise: d.amountPaise, keyId: razorpay.keyId });
}
