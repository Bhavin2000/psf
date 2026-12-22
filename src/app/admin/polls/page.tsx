import { count, desc } from "drizzle-orm";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action";
import { BarList } from "@/components/admin/charts";
import { ButtonLink } from "@/components/admin/link";
import { PageHead, Status } from "@/components/admin/ui";
import { Card } from "@/components/ui/primitives";
import { setPollOpen } from "@/lib/admin/content";
import { getDb } from "@/lib/db";
import { contentPolls, pollVotes } from "@/lib/db/schema";
import { shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Polls" };

export default async function Polls() {
  await requirePage("editor");
  const db = await getDb();
  const [polls, votes] = await Promise.all([db.select().from(contentPolls).orderBy(desc(contentPolls.createdAt)), db.select({ poll: pollVotes.pollId, key: pollVotes.optionKey, n: count() }).from(pollVotes).groupBy(pollVotes.pollId, pollVotes.optionKey)]);
  return (
    <>
      <PageHead title="Polls" intro="The open poll shows on the Events page. People vote once, after logging in."><ButtonLink href="/admin/polls/new">New poll</ButtonLink></PageHead>
      <div className="grid gap-4 lg:grid-cols-2">
        {polls.map((p) => (
          <Card key={p.id} className="flex flex-col gap-4 p-4 lg:p-5">
            <div className="flex items-start justify-between gap-3"><Link href={`/admin/polls/${p.id}`} className="font-bold text-brand">{p.data.question.en}</Link><Status value={p.status} /></div>
            <BarList rows={p.data.options.map((o) => ({ label: o.label.en, value: o.offlineVotes + (votes.find((v) => v.poll === p.id && v.key === o.key)?.n ?? 0) }))} />
            <div className="flex items-center justify-between gap-3 text-sm text-mute">Last day: {shortDate(p.data.closesOn)}<ActionButton action={setPollOpen.bind(null, p.id, p.status === "closed")}>{p.status === "closed" ? "Open again" : "Close now"}</ActionButton></div>
          </Card>
        ))}
      </div>
      {!polls.length && <Card className="p-8 text-center text-sm text-mute">No polls yet.</Card>}
    </>
  );
}
