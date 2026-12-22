import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CompletedEvent } from "@/components/event/completed-event";
import { UpcomingEvent } from "@/components/event/upcoming-event";
import { getDb } from "@/lib/db";
import { contentEvents } from "@/lib/db/schema";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Preview" };
export default async function PreviewEvent({ params }: PageProps<"/admin/preview/event/[slug]">) {
  await requirePage("editor");
  const [row] = await (await getDb()).select().from(contentEvents).where(eq(contentEvents.slug, (await params).slug));
  if (!row) notFound();
  return <div className="-mx-4 lg:-mx-8"><p className="bg-warm px-4 py-2.5 text-center text-sm font-bold text-warm-ink">Preview of the last saved version. Visitors can&apos;t see this page.</p>{row.status === "completed" ? <CompletedEvent event={row.data} /> : <UpcomingEvent event={row.data} />}</div>;
}
