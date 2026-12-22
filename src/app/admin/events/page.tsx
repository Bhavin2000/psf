import { desc } from "drizzle-orm";
import Link from "next/link";
import { ButtonLink } from "@/components/admin/link";
import { Filters, PageHead, Status, Table } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contentEvents } from "@/lib/db/schema";
import { longDate, rupees } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: PageProps<"/admin/events">) {
  await requirePage("editor");
  const status = String((await searchParams).status ?? "");
  const rows = (await (await getDb()).select().from(contentEvents).orderBy(desc(contentEvents.date))).filter((r) => !status || r.status === status);
  return (
    <>
      <PageHead title="Events" intro="Drives and events, in every language, with what they need and where the money went."><ButtonLink href="/admin/events/new">New event</ButtonLink></PageHead>
      <Filters path="/admin/events" query={{ status }} name="status" options={[["", "All"], ["draft", "Drafts"], ["upcoming", "Upcoming"], ["completed", "Completed"], ["cancelled", "Cancelled"]]} />
      <Table head={["Event", "Date", "Status", "To do", { label: "Goal", right: true }]} empty="No events here."
        rows={rows.map(({ data: e, ...r }) => ({ key: r.slug, cells: [<Link key="a" href={`/admin/events/${r.slug}`} className="font-bold text-brand">{e.title.en}</Link>, <span key="d" className="whitespace-nowrap">{longDate(r.date)}</span>, <Status key="s" value={r.status} />, <span key="t" className="text-mute">{todo(e).join(", ") || "—"}</span>, e.goal ? rupees(e.goal) : "—"] }))} />
    </>
  );
}

const todo = (e: (typeof contentEvents.$inferSelect)["data"]) => [
  !e.title.hi || !e.title.mr || !e.story.hi || !e.story.mr ? "translate" : "", !e.cover ? "main photo" : "",
  e.status === "completed" && !e.photos.some(Boolean) ? "photos" : "", e.status === "completed" && !e.bills.some(Boolean) ? "bills" : "", e.status === "completed" && !e.expenses.length ? "expenses" : "",
].filter(Boolean);
