import { EventEditor } from "@/components/admin/event-editor";
import { PageHead } from "@/components/admin/ui";
import { today } from "@/lib/analytics/ingest";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "New event" };

export default async function NewEvent() {
  await requirePage("editor");
  return (
    <>
      <PageHead title="New event" intro="Save it as a draft first. Nothing shows on the site until the status is Upcoming or Completed." />
      <EventEditor ngo={(await getSite()).name} isNew initial={{
        slug: "", status: "draft", title: { en: "" }, date: today(), place: "", summary: { en: "" }, story: { en: "" }, peopleHelped: 0, audience: { en: "" }, highlights: [], cover: null, coverAlt: "Photo from the drive", photos: [], bills: [], expenses: [],
        goal: 0, venue: "", startTime: "09:00", endTime: "13:00", halfEndTime: "11:00", dropOffBy: "", dropOffAddress: "", pickupArea: "", volunteerSpots: 0, roles: ["pack", "hand"], items: [],
        offline: { raised: 0, donors: 0, volunteers: 0, itemGivers: 0, people: { donors: [], volunteers: [], items: [] } },
      }} />
    </>
  );
}
