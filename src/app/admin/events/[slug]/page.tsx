import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventEditor } from "@/components/admin/event-editor";
import { ButtonLink } from "@/components/admin/link";
import { PageHead } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contentEvents } from "@/lib/db/schema";
import { getEventStats } from "@/lib/event-stats";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export default async function EditEvent({ params }: PageProps<"/admin/events/[slug]">) {
  await requirePage("editor");
  const { slug } = await params;
  const [row] = await (await getDb()).select().from(contentEvents).where(eq(contentEvents.slug, slug));
  if (!row) notFound();
  const stats = await getEventStats(row.data);
  return (
    <>
      <PageHead title={row.data.title.en}>
        <ButtonLink variant="secondary" href={`/admin/pledges?event=${slug}`}>Pledges</ButtonLink><ButtonLink variant="secondary" href={`/admin/volunteers?event=${slug}`}>Volunteers</ButtonLink>
        {(row.status === "upcoming" || row.status === "completed") && <ButtonLink variant="secondary" href={`/en/events/${slug}`} prefetch={false}>View on site</ButtonLink>}
      </PageHead>
      <EventEditor ngo={(await getSite()).name} initial={row.data} isNew={false} version={row.updatedAt.toISOString()} onlineRaised={stats.raised - row.data.offline.raised} />
    </>
  );
}
