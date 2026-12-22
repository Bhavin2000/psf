import { asc, eq } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action";
import { Filters, PageHead, Status, Table } from "@/components/admin/ui";
import { setAttendance } from "@/lib/admin/operations";
import { eventMap } from "@/lib/admin/queries";
import { getDb } from "@/lib/db";
import { user as users, volunteerSignups } from "@/lib/db/schema";
import { shortDate } from "@/lib/format";
import { atLeast, maskEmail, maskPhone, requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Volunteers" };
const roleNames: Record<string, string> = { pack: "Packing", hand: "Handing out", photo: "Photos", crowd: "Crowd help" };

export default async function Volunteers({ searchParams }: PageProps<"/admin/volunteers">) {
  const me = await requirePage("editor");
  const event = String((await searchParams).event ?? "");
  const [all, events] = await Promise.all([(await getDb()).select({ v: volunteerSignups, u: users }).from(volunteerSignups).innerJoin(users, eq(users.id, volunteerSignups.userId)).orderBy(asc(users.name)), eventMap()]);
  const full = atLeast(me.role, "admin");
  const rows = all.filter(({ v }) => !event || v.eventSlug === event);
  return (
    <>
      <PageHead title="Volunteers" intro="People who joined on the website. Confirm them, then mark who came. People who attended show on the drive's page." />
      <Filters path="/admin/volunteers" query={{ event }} name="event" options={[["", "Every drive"], ...[...new Set(all.map(({ v }) => v.eventSlug))].map((s): [string, string] => [s, events.get(s)?.title.en ?? s])]} />
      <Table head={["Name", "Drive", "Wants to do", "Status", ""]} empty="Nobody has joined online yet."
        rows={rows.map(({ v, u }) => ({ key: v.id, cells: [
          <span key="n" className="flex flex-col"><b>{u.name || "No name"}</b><span className="text-mute">{full ? u.email : maskEmail(u.email)}{u.phone && ` · ${full ? u.phone : maskPhone(u.phone)}`}</span></span>,
          <span key="e" className="flex flex-col">{events.get(v.eventSlug)?.title.en ?? v.eventSlug}<span className="text-mute">{events.get(v.eventSlug) && shortDate(events.get(v.eventSlug)!.date)}</span></span>,
          <span key="r" className="flex flex-col">{v.roles.map((r) => roleNames[r]).join(", ")}<span className="text-mute">{v.shift === "full" ? "Full time" : "Half time"}</span></span>, <Status key="s" value={v.status} />,
          <span key="a" className="flex flex-wrap gap-1.5">{v.status === "joined" && <ActionButton action={setAttendance.bind(null, v.id, "confirmed")}>Confirm</ActionButton>}{v.status !== "attended" && <ActionButton action={setAttendance.bind(null, v.id, "attended")}>Came</ActionButton>}{v.status !== "no_show" && <ActionButton action={setAttendance.bind(null, v.id, "no_show")}>Didn&apos;t come</ActionButton>}</span>,
        ] }))} />
    </>
  );
}
