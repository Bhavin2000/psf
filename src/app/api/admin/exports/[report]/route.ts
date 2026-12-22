import { asc, eq } from "drizzle-orm";
import { eventMap } from "@/lib/admin/queries";
import { audit } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { donations, itemPledges } from "@/lib/db/schema";
import { donationNo } from "@/lib/donations";
import { financialYear } from "@/lib/format";
import { staff } from "@/lib/staff";

type Cell = string | number | null | undefined;
/** A leading apostrophe stops Excel from running a donor's text as a formula. */
const cell = (v: Cell) => { const s = String(v ?? ""); return `"${(typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`; };
const day = (d: Date | null) => d && new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);

export async function GET(req: Request, { params }: RouteContext<"/api/admin/exports/[report]">) {
  const user = await staff("admin");
  if (!user) return new Response("Not allowed", { status: 403 });
  const { report } = await params;
  const asked = new URL(req.url).searchParams.get("fy") ?? "";
  const fy = /^\d{4}-\d{2}$/.test(asked) ? asked : financialYear(new Date());
  const db = await getDb();
  const events = await eventMap();
  const title = (slug: string | null) => (slug ? (events.get(slug)?.title.en ?? slug) : "General fund");
  let rows: Cell[][];

  if (report === "donations" || report === "80g") {
    const paid = (await db.select().from(donations).where(eq(donations.status, "paid")).orderBy(asc(donations.paidAt))).filter((d) => financialYear(d.paidAt!) === fy);
    rows = report === "donations"
      ? [["Number", "Receipt", "Date", "Name", "Email", "Phone", "City", "Amount (Rs)", "For", "Method", "Razorpay payment", "Test"], ...paid.map((d) => [donationNo(d), d.receiptNo, day(d.paidAt), d.donorName, d.donorEmail, d.phone, d.city, d.amountPaise / 100, title(d.eventSlug), d.method, d.rzpPaymentId, d.isTest ? "yes" : ""])]
      : [["Receipt", "Date", "Donor name", "PAN", "Address", "Amount (Rs)", "Mode"], ...paid.filter((d) => d.pan && !d.isTest).map((d) => [d.receiptNo, day(d.paidAt), d.donorName, d.pan, d.address, d.amountPaise / 100, "Electronic"])];
  } else if (report === "expenses") {
    rows = [["Drive", "Date", "Spent on", "Amount (Rs)"], ...[...events.values()].sort((a, b) => a.date.localeCompare(b.date)).flatMap((e) => e.expenses.map((x) => [e.title.en, e.date, x.label.en, x.amount]))];
  } else if (report === "pledges") {
    rows = [["Date", "Drive", "Name", "Phone", "Email", "Item", "Pledged", "Received", "How", "Pickup address", "Status"], ...(await db.select().from(itemPledges).orderBy(asc(itemPledges.createdAt))).map((p) => [day(p.createdAt), title(p.eventSlug), p.name, p.phone, p.email, events.get(p.eventSlug)?.items?.find((i) => i.key === p.itemKey)?.name.en ?? p.itemKey, p.qty, p.qtyReceived, p.mode, p.pickupAddress, p.status])];
  } else return new Response("Not found", { status: 404 });

  const yearly = report === "donations" || report === "80g";
  await audit(user, { action: "download", entity: "report", id: yearly ? `${report} ${fy}` : report, after: { rows: rows.length - 1 } });
  // The mark at the start makes Excel read Hindi and Marathi correctly.
  return new Response(`\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${report}${yearly ? `-${fy}` : ""}.csv"`, "cache-control": "private, no-store" } });
}
