import { NextResponse } from "next/server";
import { z } from "zod";
import { afterPaid, markPaid } from "@/lib/donations";
import { fetchPayment, validCheckout } from "@/lib/razorpay";

const body = z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() });

/**
 * Called by the browser right after Checkout. The signature proves the ids came from Razorpay,
 * then we ask Razorpay itself for the payment: nothing the browser says about money is trusted.
 */
export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success || !validCheckout(p.data.razorpay_order_id, p.data.razorpay_payment_id, p.data.razorpay_signature)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  try {
    const pay = await fetchPayment(p.data.razorpay_payment_id);
    if (pay.status === "captured" && pay.order_id === p.data.razorpay_order_id) {
      const paid = await markPaid({ orderId: pay.order_id, paymentId: pay.id, method: pay.method, amountPaise: pay.amount });
      if (paid) await afterPaid(paid);
      return NextResponse.json({ status: "paid" });
    }
  } catch (e) {
    console.error("verify", e);
  }
  // Not captured yet: the webhook will confirm it and the thank-you page keeps checking.
  return NextResponse.json({ status: "pending" });
}
