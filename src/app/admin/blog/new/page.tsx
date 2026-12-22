import { PostEditor } from "@/components/admin/post-editor";
import { PageHead } from "@/components/admin/ui";
import { eventOptions } from "@/lib/admin/queries";
import { today } from "@/lib/analytics/ingest";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "New story" };

export default async function NewPost() {
  const user = await requirePage("editor");
  return <><PageHead title="New story" /><PostEditor ngo={(await getSite()).name} isNew scheduled={false} status="draft" publishAt={new Date().toISOString()} events={await eventOptions()} initial={{ slug: "", category: "drive", title: { en: "" }, excerpt: { en: "" }, author: user.name, date: today(), minutes: 3, cover: null, eventSlug: "", body: { en: "" } }} /></>;
}
