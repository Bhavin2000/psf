import { desc } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action";
import { AssignPickup, ReceiveItem } from "@/components/admin/ops";
import { Filters, PageHead, Status } from "@/components/admin/ui";
import { Card } from "@/components/ui/primitives";
import { cancelPledge } from "@/lib/admin/operations";
import { eventMap, fieldTeam } from "@/lib/admin/queries";
import { getDb } from "@/lib/db";
import { itemPledges } from "@/lib/db/schema";
import { shortDate } from "@/lib/format";
import { atLeast, maskEmail, maskPhone, requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Pledges & pickups" };

export default async function Pledges({ searchParams }: PageProps<"/admin/pledges">) {
  const user = await requirePage("editor");
  const q = await searchParams;
  const query = { event: String(q.event ?? ""), show: String(q.show ?? "") };
  const [all, events, team] = await Promise.all([(await getDb()).select().from(itemPledges).orderBy(desc(itemPledges.createdAt)).limit(1000), eventMap(), fieldTeam()]);
  const full = atLeast(user.role, "admin");
  const groups = [...Map.groupBy(all, (p) => p.groupId).values()].filter((g) => {
    const open = g.some((p) => p.status === "pledged" || p.status === "partly_received");
    return (!query.event || g[0].eventSlug === query.event) && (query.show === "all" || (query.show === "pickup" ? open && g[0].mode === "pickup" : open));
  });
  return (
    <>
      <PageHead title="Pledges & pickups" intro="Mark what has arrived and send a field volunteer to each pickup. They see the address and phone number only for pickups assigned to them, until done." />
      <div className="flex flex-wrap gap-3"><Filters path="/admin/pledges" query={query} name="show" options={[["", "Still to come"], ["pickup", "Pickups"], ["all", "All"]]} /><Filters path="/admin/pledges" query={query} name="event" options={[["", "Every drive"], ...[...new Set(all.map((p) => p.eventSlug))].map((s): [string, string] => [s, events.get(s)?.title.en ?? s])]} /></div>
      {!groups.length && <Card className="p-8 text-center text-sm text-mute">No pledges here.</Card>}
      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((g) => {
          const p = g[0], event = events.get(p.eventSlug);
          return (
            <Card key={p.groupId} className="flex flex-col gap-3 p-4 text-sm lg:p-5">
              <div className="flex justify-between gap-3"><span className="flex flex-col"><b className="text-base">{p.name}</b><span className="text-mute">{event?.title.en ?? p.eventSlug} · {shortDate(p.createdAt)}</span></span><Status value={g.every((x) => x.status === p.status) ? p.status : "partly_received"} /></div>
              <span>{full ? <><a href={`tel:+91${p.phone}`} className="font-bold text-brand">{p.phone}</a> · {p.email}</> : <span className="text-mute">{maskPhone(p.phone)} · {maskEmail(p.email)}</span>}</span>
              <span>{p.mode === "pickup" ? <><b>Pickup:</b> {full ? p.pickupAddress : "address visible to admins and the assigned volunteer"}</> : <b>Will drop off</b>}</span>
              {g.map((x) => <ReceiveItem key={`${x.id}${x.qtyReceived}`} id={x.id} name={event?.items?.find((i) => i.key === x.itemKey)?.name.en ?? x.itemKey} qty={x.qty} received={x.qtyReceived} />)}
              <div className="flex flex-wrap items-center justify-between gap-2">{p.mode === "pickup" ? <AssignPickup groupId={p.groupId} value={p.assignedTo ?? ""} people={team} /> : <span />}{g.every((x) => x.status === "pledged") && <ActionButton confirm="Cancel this pledge?" action={cancelPledge.bind(null, p.groupId)}>Cancel pledge</ActionButton>}</div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
