import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/admin/link";
import { PostEditor } from "@/components/admin/post-editor";
import { PageHead } from "@/components/admin/ui";
import { eventOptions } from "@/lib/admin/queries";
import { getDb } from "@/lib/db";
import { contentPosts } from "@/lib/db/schema";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export default async function EditPost({ params }: PageProps<"/admin/blog/[slug]">) {
  await requirePage("editor");
  const [row] = await (await getDb()).select().from(contentPosts).where(eq(contentPosts.slug, (await params).slug));
  if (!row) notFound();
  const scheduled = row.status === "published" && row.publishAt > new Date();
  return <><PageHead title={row.data.title.en}>{row.status === "published" && !scheduled && <ButtonLink variant="secondary" href={`/en/blog/${row.slug}`} prefetch={false}>View on site</ButtonLink>}</PageHead><PostEditor ngo={(await getSite()).name} initial={row.data} isNew={false} status={row.status} scheduled={scheduled} publishAt={row.publishAt.toISOString()} events={await eventOptions()} /></>;
}
