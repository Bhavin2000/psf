import "server-only";

/** Local stand-ins (embedded database, test checkout, emails in the terminal) never run in production by accident. */
export const isLocal = process.env.NODE_ENV !== "production" || process.env.ALLOW_LOCAL_SERVICES === "true";

export const razorpay = {
  keyId: process.env.RAZORPAY_KEY_ID ?? "",
  keySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
};

export const paymentsMode: "razorpay" | "test" | "off" = razorpay.keyId && razorpay.keySecret ? "razorpay" : isLocal ? "test" : "off";
