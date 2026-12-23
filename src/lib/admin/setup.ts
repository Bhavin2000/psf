import "server-only";
import { config, hasName, isDrawing, type Site } from "@/config/site";
import { paymentsMode, razorpay } from "../env";

type Todo = { text: string; why: string; href?: string; done: boolean };

/** What is still missing before the site can go live. Shown on the dashboard until everything is done. */
export function setupList(site: Site, publicDrives: number): { content: Todo[]; services: Todo[] } {
  const on = (...keys: string[]) => keys.every((k) => !!process.env[k]);
  const settings = "/admin/settings";
  return {
    content: [
      { text: "NGO's real name", why: "In the header, on receipts and on Google", href: settings, done: hasName(site) },
      { text: "Address, phone and email", why: "People check these before they give", href: settings, done: !!(site.addressLine && site.city && site.phone && site.email) },
      { text: "Registration number and PAN", why: "Printed on every receipt", href: settings, done: !!(site.regNo && site.pan) },
      { text: "Team", why: "Real names and faces build trust", href: settings, done: site.team.length > 0 },
      { text: "At least one document", why: "For example the registration certificate", href: settings, done: site.documents.some((d) => d.href) },
      { text: "Your own photos on Home and About", why: "Drawings are shown until then", href: settings, done: !!site.heroPhoto && !!site.teamPhoto && !isDrawing(site.heroPhoto) && !isDrawing(site.teamPhoto) },
      { text: "First drive published", why: "Two drafts are ready to fill in", href: "/admin/events", done: publicDrives > 0 },
    ],
    services: [
      { text: "Real address", why: "NEXT_PUBLIC_SITE_URL, set before building", done: config.url.startsWith("https://") },
      { text: "Database", why: "DATABASE_URL", done: on("DATABASE_URL") },
      { text: "Payments", why: paymentsMode !== "razorpay" ? "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET" : razorpay.keyId.startsWith("rzp_live_") ? "Live keys" : "Test keys are in use: no real money moves", done: razorpay.keyId.startsWith("rzp_live_") && !!razorpay.keySecret },
      { text: "Payment reports from Razorpay", why: "RAZORPAY_WEBHOOK_SECRET", done: on("RAZORPAY_WEBHOOK_SECRET") },
      { text: "Email", why: "RESEND_API_KEY and EMAIL_FROM", done: on("RESEND_API_KEY", "EMAIL_FROM") },
      { text: "Photo storage", why: "The five R2_ values", done: on("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL") },
      { text: "Cloudflare cache", why: "CF_API_TOKEN and CF_ZONE_ID", done: on("CF_API_TOKEN", "CF_ZONE_ID") },
      { text: "Giving people roles", why: "ROLE_API_SECRET", done: on("ROLE_API_SECRET") },
    ],
  };
}
