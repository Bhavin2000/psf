import { and, count, countDistinct, desc, eq, gte, sum } from "drizzle-orm";
import Link from "next/link";
import { Box, Kpi, PageHead, Status, Table } from "@/components/admin/ui";
import { ButtonLink } from "@/components/admin/link";
import { getUpcomingEvents, spentOn, getCompletedEvents } from "@/lib/content";
import { getDb } from "@/lib/db";
import { auditLog, celebrationRequests, contactMessages, donations, itemPledges, submissions } from "@/lib/db/schema";
import { getEventStats } from "@/lib/event-stats";
import { rupees, shortDate } from "@/lib/format";
import { atLeast, staff } from "@/lib/staff";
import { today } from "@/lib/analytics/ingest";
import { describe } from "@/lib/admin/describe";

export const instant = false;

export default async function Dashboard() {
  // Not requirePage: that sends people to /admin, which is this page. The layout shows the login instead.
  const user = await staff("editor");
  if (!user) return null;
  const db = await getDb();
  const isAdmin = atLeast(user.role, "admin");
  const day = today();
  const since = (d: string) => and(eq(donations.status, "paid"), gte(donations.paidAt, new Date(`${d}T00:00:00+05:30`)));
  const money = async (d: string) => { const [r] = await db.select({ paise: sum(donations.amountPaise), n: count(), people: countDistinct(donations.donorEmail) }).from(donations).where(since(d)); return { rs: Number(r.paise ?? 0) / 100, n: r.n, people: r.people }; };
  const n = async (q: PromiseLike<{ n: number }[]>) => (await q)[0].n;
  const [now, month, pledges, requests, messages, approvals, upcoming, done, recent] = await Promise.all([
    money(day), money(`${day.slice(0, 8)}01`),
    n(db.select({ n: countDistinct(itemPledges.groupId) }).from(itemPledges).where(eq(itemPledges.status, "pledged"))), n(db.select({ n: count() }).from(celebrationRequests).where(eq(celebrationRequests.status, "submitted"))),
    n(db.select({ n: count() }).from(contactMessages).where(eq(contactMessages.handled, false))), n(db.select({ n: count() }).from(submissions).where(eq(submissions.status, "pending"))),
    getUpcomingEvents(), getCompletedEvents(), db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(6),
  ]);
  const live = await Promise.all([...upcoming, ...done.slice(0, 2)].map(async (e) => ({ e, s: await getEventStats(e) })));
  return (
    <>
      <PageHead title={`Hello, ${(user.name || user.email).split(/[\s@]/)[0]}`}><ButtonLink href="/admin/events/new">New event</ButtonLink><ButtonLink variant="secondary" href="/admin/blog/new">New story</ButtonLink></PageHead>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {isAdmin && <><Kpi label="Donated online today" value={rupees(now.rs)} note={`${now.n} donations`} href="/admin/donations" /><Kpi label="Online this month" value={rupees(month.rs)} note={`${month.n} from ${month.people} people`} href="/admin/reports" /></>}
        <Kpi label="Pledges to receive" value={pledges} href="/admin/pledges" /><Kpi label="Waiting for approval" value={approvals} href="/admin/approvals" />
        <Kpi label="New celebration requests" value={requests} href="/admin/celebrations" /><Kpi label="Unread messages" value={messages} href="/admin/messages" />
      </div>
      <h2 className="mt-2 text-lg font-extrabold">Drives</h2>
      <Table head={["Drive", "Status", { label: "Raised", right: true }, { label: "Spent", right: true }, { label: "Donors", right: true }, { label: "Volunteers", right: true }]}
        rows={live.map(({ e, s }) => ({ key: e.slug, cells: [<Link key="a" href={`/admin/events/${e.slug}`} className="font-bold text-brand">{e.title.en}</Link>, <Status key="s" value={e.status} />, <>{rupees(s.raised)}{e.goal ? <span className="text-mute"> of {rupees(e.goal)}</span> : null}</>, rupees(spentOn(e)), s.donors, <>{s.volunteers}{e.volunteerSpots ? <span className="text-mute"> of {e.volunteerSpots}</span> : null}</>] }))} empty="No drives yet. Create the first one." />
      <Box title="Latest changes">{recent.length ? <ul className="flex flex-col gap-2 text-sm">{recent.map((r) => <li key={r.id} className="flex justify-between gap-3"><span>{describe(r)}</span><span className="shrink-0 text-mute">{shortDate(r.at)}</span></li>)}</ul> : <p className="text-sm text-mute">Changes made here will be listed.</p>}</Box>
    </>
  );
}
