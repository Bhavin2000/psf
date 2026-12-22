import { desc, eq } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action";
import { Filters, PageHead, Status } from "@/components/admin/ui";
import { Card, Photo } from "@/components/ui/primitives";
import { decideSubmission } from "@/lib/admin/operations";
import { eventMap } from "@/lib/admin/queries";
import { getDb } from "@/lib/db";
import { submissions, user } from "@/lib/db/schema";
import { rupees, shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Approvals" };

export default async function Approvals({ searchParams }: PageProps<"/admin/approvals">) {
  await requirePage("editor");
  const status = (await searchParams).status === "decided" ? "decided" : "";
  const [all, events] = await Promise.all([(await getDb()).select({ s: submissions, who: user.name }).from(submissions).leftJoin(user, eq(user.id, submissions.userId)).orderBy(desc(submissions.createdAt)).limit(200), eventMap()]);
  const rows = all.filter(({ s }) => (s.status === "pending") !== (status === "decided"));
  return (
    <>
      <PageHead title="Approvals" intro="Photos and bills from field volunteers. Approved ones go on the drive's page straight away. Check that bills hide personal details and people agreed to be in photos." />
      <Filters path="/admin/approvals" query={{ status }} name="status" options={[["", "Waiting"], ["decided", "Decided"]]} />
      {!rows.length && <Card className="p-8 text-center text-sm text-mute">Nothing here.</Card>}
      <div className="grid gap-4 lg:grid-cols-3">
        {rows.map(({ s, who }) => (
          <Card key={s.id} className="flex flex-col overflow-hidden">
            <a href={s.url} target="_blank" rel="noopener"><Photo src={s.url} alt={s.note ?? s.kind} sizes="400px" className={s.kind === "bill" ? "aspect-3/4" : "aspect-4/3"} /></a>
            <div className="flex flex-col gap-2 p-4 text-sm">
              <b>{s.kind === "bill" ? `Bill · ${rupees(s.amount ?? 0)}` : "Photo"}{s.note && ` · ${s.note}`}</b><span className="text-mute">{events.get(s.eventSlug)?.title.en ?? s.eventSlug} · {who ?? "Deleted account"} · {shortDate(s.createdAt)}</span>
              {s.status === "pending" ? <div className="flex gap-2"><ActionButton variant="primary" action={decideSubmission.bind(null, s.id, true)}>Approve</ActionButton><ActionButton action={decideSubmission.bind(null, s.id, false)}>Reject</ActionButton></div> : <Status value={s.status} />}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
