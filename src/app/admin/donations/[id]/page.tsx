import { asc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action";
import { Box, PageHead, Status } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { resendReceipt } from "@/lib/admin/operations";
import { getAnyEvent } from "@/lib/content";
import { getDb } from "@/lib/db";
import { donations, webhookEvents } from "@/lib/db/schema";
import { donationNo } from "@/lib/donations";
import { methodLabel, rupees } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Donation" };
const when = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "medium" });

export default async function DonationDetail({ params }: PageProps<"/admin/donations/[id]">) {
  await requirePage("admin");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await getDb();
  const [d] = await db.select().from(donations).where(eq(donations.id, id));
  if (!d) notFound();
  const [event, hooks] = await Promise.all([
    d.eventSlug ? getAnyEvent(d.eventSlug) : null,
    d.rzpOrderId ? db.select({ id: webhookEvents.id, type: webhookEvents.type, at: webhookEvents.processedAt }).from(webhookEvents).where(sql`${webhookEvents.payload}->'payload'->'payment'->'entity'->>'order_id' = ${d.rzpOrderId}`).orderBy(asc(webhookEvents.processedAt)) : [],
  ]);
  const facts: [string, React.ReactNode][] = [
    ["For", event ? <Link key="e" href={`/admin/events/${event.slug}`} className="font-bold text-brand">{event.title.en}</Link> : "General fund"], ["Email", d.donorEmail], ["Phone", d.phone], ["Shown publicly as", d.display === "anon" ? "Anonymous" : "First name and city"], ["City", d.city], ["Message", d.message],
    ["PAN", d.pan], ["Address", d.address], ["Receipt", d.receiptNo], ["Method", d.isTest ? "Test, no money moved" : methodLabel(d.method)], ["Razorpay order", d.rzpOrderId], ["Razorpay payment", d.rzpPaymentId],
  ];
  const timeline = [{ key: "c", text: "Donation started", at: d.createdAt }, ...hooks.map((h) => ({ key: h.id, text: `Razorpay said: ${h.type}`, at: h.at })), ...(d.paidAt ? [{ key: "p", text: "Marked as paid", at: d.paidAt }] : [])].sort((a, b) => +a.at - +b.at);
  return (
    <>
      <PageHead title={`${rupees(d.amountPaise / 100)} from ${d.donorName}`} intro={donationNo(d)}>{d.status === "paid" && <><a href={`/api/donations/${d.id}/receipt`} className={buttonClass({ variant: "secondary", size: "sm" })}>Receipt PDF</a><ActionButton confirm={`Email it to ${d.donorEmail}?`} action={resendReceipt.bind(null, d.id)}>Send receipt again</ActionButton></>}</PageHead>
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Box title="Details"><dl className="grid grid-cols-[140px_1fr] gap-y-2.5 text-sm"><dt className="text-mute">Status</dt><dd><Status value={d.status} /></dd>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-mute">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl></Box>
        <Box title="What happened"><ol className="flex flex-col gap-3 text-sm">{timeline.map((x) => <li key={x.key} className="flex flex-col"><b>{x.text}</b><span className="text-mute">{when.format(x.at)}</span></li>)}</ol></Box>
      </div>
    </>
  );
}
