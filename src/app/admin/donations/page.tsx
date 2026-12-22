import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import Form from "next/form";
import Link from "next/link";
import { Filters, PageHead, Status, Table } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { eventMap } from "@/lib/admin/queries";
import { getDb } from "@/lib/db";
import { donations } from "@/lib/db/schema";
import { donationNo } from "@/lib/donations";
import { methodLabel, rupees, shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Donations" };
const PER_PAGE = 50;

export default async function Donations({ searchParams }: PageProps<"/admin/donations">) {
  await requirePage("admin");
  const s = await searchParams;
  const query = { status: String(s.status ?? ""), q: String(s.q ?? "").slice(0, 80) };
  const page = Math.max(1, Number(s.page) || 1);
  const like = `%${query.q.replace(/[\\%_]/g, "\\$&")}%`;
  const number = /^(?:DN-\d{4}-)?0*(\d{1,9})$/i.exec(query.q)?.[1];
  const where = and(...([
    eq(donations.status, (["created", "failed", "refunded"] as const).find((v) => v === query.status) ?? "paid"),
    query.q && or(ilike(donations.donorName, like), ilike(donations.donorEmail, like), ilike(donations.phone, like), ilike(donations.receiptNo, like), ilike(donations.rzpPaymentId, like), number ? eq(donations.number, Number(number)) : undefined),
  ].filter(Boolean) as SQL[]));
  const db = await getDb();
  const [rows, [{ n }], events] = await Promise.all([db.select().from(donations).where(where).orderBy(desc(donations.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE), db.select({ n: count() }).from(donations).where(where), eventMap()]);
  const link = (p: number) => `/admin/donations?${new URLSearchParams(Object.entries({ ...query, page: String(p) }).filter(([, v]) => v))}`;
  return (
    <>
      <PageHead title="Donations" intro="Read only. To refund someone, use the Razorpay dashboard; the status here changes by itself." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Filters path="/admin/donations" query={query} name="status" options={[["", "Paid"], ["created", "Not finished"], ["failed", "Failed"], ["refunded", "Refunded"]]} />
        <Form action="/admin/donations" className="flex gap-2">{query.status && <input type="hidden" name="status" value={query.status} />}<input name="q" type="search" defaultValue={query.q} aria-label="Search donations" placeholder="Name, email, phone, receipt…" className="field !min-h-10 !w-64 !text-sm" /><Button type="submit" size="sm" variant="secondary">Search</Button></Form>
      </div>
      <Table head={["Donor", "For", "Date", "Method", "Status", { label: "Amount", right: true }]} empty="No donations match."
        rows={rows.map((d) => ({ key: d.id, cells: [
          <Link key="n" href={`/admin/donations/${d.id}`} className="flex flex-col"><b className="text-brand">{d.donorName}</b><span className="text-mute">{donationNo(d)} · {d.donorEmail}</span></Link>, d.eventSlug ? (events.get(d.eventSlug)?.title.en ?? d.eventSlug) : "General fund",
          <span key="d" className="whitespace-nowrap">{shortDate(d.paidAt ?? d.createdAt)}</span>, d.isTest ? "Test" : methodLabel(d.method) || "—", <Status key="s" value={d.status} />, <b key="a">{rupees(d.amountPaise / 100)}</b>,
        ] }))} />
      <div className="flex items-center justify-between text-sm text-mute"><span>{n} in total</span><span className="flex gap-4 font-bold text-brand">{page > 1 && <Link href={link(page - 1)}>Newer</Link>}{page * PER_PAGE < n && <Link href={link(page + 1)}>Older</Link>}</span></div>
    </>
  );
}
