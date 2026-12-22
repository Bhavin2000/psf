import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PollEditor } from "@/components/admin/poll-editor";
import { PageHead } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contentPolls } from "@/lib/db/schema";
import { requirePage } from "@/lib/staff";

export const instant = false;
export default async function EditPoll({ params }: PageProps<"/admin/polls/[id]">) {
  await requirePage("editor");
  const [row] = await (await getDb()).select().from(contentPolls).where(eq(contentPolls.id, (await params).id));
  if (!row) notFound();
  return <><PageHead title="Edit poll" intro="Fix wording or the closing date. Changing what an option means after people voted would be unfair to them." /><PollEditor isNew={false} initial={row.data} /></>;
}
