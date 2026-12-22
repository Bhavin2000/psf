import { NextResponse } from "next/server";
import { z } from "zod";
import { afterPaid, getDonationFor, markPaid } from "@/lib/donations";
import { paymentsMode } from "@/lib/env";

/** Stands in for Razorpay while there are no keys. Does not exist once keys are set. */
export async function POST(req: Request) {
  if (paymentsMode !== "test") return NextResponse.json({ error: "notFound" }, { status: 404 });
  const p = z.object({ id: z.string(), token: z.string() }).safeParse(await req.json().catch(() => null));
  const d = p.success && (await getDonationFor(p.data.id, { token: p.data.token }));
  if (!d || !d.isTest) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const paid = await markPaid({ orderId: d.rzpOrderId!, paymentId: `testpay_${d.id}`, method: "test", amountPaise: d.amountPaise });
  if (paid) await afterPaid(paid);
  return NextResponse.json({ status: "paid" });
}
