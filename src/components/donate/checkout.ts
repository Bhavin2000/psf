"use client";

type Order = { mode: "razorpay" | "test"; id: string; token: string; orderId: string; amountPaise: number; keyId: string };
type RazorpayResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
declare global {
  interface Window { Razorpay?: new (o: object) => { open(): void; on(e: string, cb: () => void): void } }
}
export type { Order };

const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const loadScript = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = Object.assign(document.createElement("script"), { src: "https://checkout.razorpay.com/v1/checkout.js", onload: () => resolve(), onerror: () => { s.remove(); reject(new Error("offline")); } });
    document.head.append(s);
  });

export async function createOrder(input: object): Promise<{ order: Order } | { error: string; fields?: Record<string, string> }> {
  const res = await post("/api/donations/order", input);
  const data = await res.json();
  return res.ok ? { order: data } : data;
}

/** Resolves "paid" once Razorpay reports success, "closed" when the donor shuts the window. */
export async function payWithRazorpay(order: Order, info: { ngo: string; name: string; email: string; phone: string }): Promise<"paid" | "closed"> {
  await loadScript();
  return new Promise((resolve) => {
    new window.Razorpay!({
      key: order.keyId, order_id: order.orderId, amount: order.amountPaise, currency: "INR", name: info.ngo,
      prefill: { name: info.name, email: info.email, contact: info.phone }, theme: { color: "#1f6b45" },
      handler: async (r: RazorpayResponse) => {
        // If this request is lost, the webhook still confirms the payment.
        await post("/api/donations/verify", r).catch(() => {});
        resolve("paid");
      },
      modal: { ondismiss: () => resolve("closed") },
    }).open();
  });
}

export const confirmTestPayment = async (order: Order) => {
  if (!(await post("/api/donations/test-confirm", { id: order.id, token: order.token })).ok) throw new Error("test payment");
};
