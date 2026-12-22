import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { razorpay } from "./env";

const api = async <T>(path: string, body?: object): Promise<T> => {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${Buffer.from(`${razorpay.keyId}:${razorpay.keySecret}`).toString("base64")}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
};

export type RazorpayPayment = { id: string; order_id: string; amount: number; amount_refunded?: number; status: string; method: string };

export const createOrder = (amountPaise: number, receipt: string, notes: Record<string, string>) =>
  api<{ id: string }>("/orders", { amount: amountPaise, currency: "INR", receipt, notes });

export const fetchPayment = (id: string) => api<RazorpayPayment>(`/payments/${encodeURIComponent(id)}`);

const matches = (payload: string, signature: string, secret: string) => {
  if (!secret) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};

export const validCheckout = (orderId: string, paymentId: string, signature: string) => matches(`${orderId}|${paymentId}`, signature, razorpay.keySecret);
export const validWebhook = (rawBody: string, signature: string) => matches(rawBody, signature, razorpay.webhookSecret);
