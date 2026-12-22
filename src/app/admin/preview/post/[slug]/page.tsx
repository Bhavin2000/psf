import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PostView } from "@/components/post-view";
import { getDb } from "@/lib/db";
import { contentPosts } from "@/lib/db/schema";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Preview" };
export default async function PreviewPost({ params }: PageProps<"/admin/preview/post/[slug]">) {
  await requirePage("editor");
  const [row] = await (await getDb()).select().from(contentPosts).where(eq(contentPosts.slug, (await params).slug));
  if (!row) notFound();
  return <div className="-mx-4 lg:-mx-8"><p className="bg-warm px-4 py-2.5 text-center text-sm font-bold text-warm-ink">Preview of the last saved version. Visitors can&apos;t see this page.</p><PostView post={row.data} /></div>;
}
