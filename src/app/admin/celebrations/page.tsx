import { desc, eq } from "drizzle-orm";
import { CelebrationForm } from "@/components/admin/ops";
import { Filters, PageHead, Status } from "@/components/admin/ui";
import { Card } from "@/components/ui/primitives";
import { getDb } from "@/lib/db";
import { celebrationRequests, user } from "@/lib/db/schema";
import { longDate, rupees, shortDate } from "@/lib/format";
import { atLeast, maskEmail, requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Celebrations" };
const occasion: Record<string, string> = { bday: "Birthday", anni: "Anniversary", mem: "In memory of", other: "Other" };
const cause: Record<string, string> = { food: "Food kits", school: "School kits", warm: "Blankets & clothes", vote: "Let people vote" };

export default async function Celebrations({ searchParams }: PageProps<"/admin/celebrations">) {
  const me = await requirePage("editor");
  const show = String((await searchParams).show ?? "");
  const all = await (await getDb()).select({ r: celebrationRequests, u: user }).from(celebrationRequests).innerJoin(user, eq(user.id, celebrationRequests.userId)).orderBy(desc(celebrationRequests.createdAt));
  const rows = all.filter(({ r }) => show === "all" || !["done", "declined"].includes(r.status));
  return (
    <>
      <PageHead title="Celebrations" intro="Requests from “Celebrate with a cause”. Approve one, then create its event with the details already filled in." />
      <Filters path="/admin/celebrations" query={{ show }} name="show" options={[["", "Open"], ["all", "All"]]} />
      {!rows.length && <Card className="p-8 text-center text-sm text-mute">No requests here.</Card>}
      {rows.map(({ r, u }) => (
        <Card key={r.id} className="flex flex-col gap-3 p-4 text-sm lg:p-5">
          <div className="flex justify-between gap-3"><span className="flex flex-col gap-0.5"><b className="text-base">{occasion[r.occasion]} · {r.forWhom}</b><span className="text-mute">{u.name} · {atLeast(me.role, "admin") ? u.email : maskEmail(u.email)} · sent {shortDate(r.createdAt)}</span></span><Status value={r.status} /></div>
          <span><b>{longDate(r.date)}</b> · {cause[r.cause]}{r.area && ` · ${r.area}`}{r.startAmount && ` · wants to start with ${rupees(r.startAmount)}`}</span>{r.message && <p className="rounded-xl bg-canvas p-3 leading-normal">{r.message}</p>}
          <CelebrationForm key={`${r.status}${r.adminNote}`} id={r.id} status={r.status} note={r.adminNote ?? ""} eventSlug={r.eventSlug} />
        </Card>
      ))}
    </>
  );
}
