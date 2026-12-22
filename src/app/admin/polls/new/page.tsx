import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { PollEditor } from "@/components/admin/poll-editor";
import { PageHead } from "@/components/admin/ui";
import { today } from "@/lib/analytics/ingest";
import { getDb } from "@/lib/db";
import { celebrationRequests, user } from "@/lib/db/schema";
import { publicName, shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "New poll" };

export default async function NewPoll({ searchParams }: PageProps<"/admin/polls/new">) {
  await requirePage("editor");
  const id = String((await searchParams).celebration ?? "");
  const [r] = /^[0-9a-f-]{36}$/.test(id) ? await (await getDb()).select({ r: celebrationRequests, name: user.name }).from(celebrationRequests).innerJoin(user, eq(user.id, celebrationRequests.userId)).where(eq(celebrationRequests.id, id)) : [];
  const option = (key: string, en: string, hi: string, mr: string) => ({ key, label: { en, hi, mr }, offlineVotes: 0 });
  const day = today();
  return <><PageHead title="New poll" /><PollEditor isNew celebrationId={r?.r.id} initial={{
    id: `poll-${day}-${randomUUID().slice(0, 4)}`, closesOn: new Date(Date.parse(day) + 7 * 864e5).toISOString().slice(0, 10),
    question: { en: r ? `${publicName(r.name)} wants to celebrate on ${shortDate(r.r.date)} with a drive. Which cause should it support?` : "" },
    options: [option("food", "Food / ration kits", "खाना / राशन किट", "अन्न / रेशन किट"), option("school", "School kits", "स्कूल किट", "स्कूल किट"), option("blanket", "Blankets", "कंबल", "ब्लँकेट")],
  }} /></>;
}
