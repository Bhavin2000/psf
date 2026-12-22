import { desc } from "drizzle-orm";
import { CopyLink } from "@/components/admin/copy";
import { PageHead } from "@/components/admin/ui";
import { Card, Photo } from "@/components/ui/primitives";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Photos & files" };
export default async function MediaAdmin() {
  await requirePage("editor");
  const rows = await (await getDb()).select().from(media).orderBy(desc(media.createdAt)).limit(120);
  return (
    <>
      <PageHead title="Photos & files" intro="The latest 120 uploads. Add new ones inside an event, a story or NGO details." />
      {!rows.length && <Card className="p-8 text-center text-sm text-mute">No uploads yet.</Card>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {rows.map((m) => <Card key={m.id} className="flex flex-col overflow-hidden">{m.type === "application/pdf" ? <a href={m.url} target="_blank" rel="noopener" className="flex aspect-square items-center justify-center bg-sand font-bold text-brand">PDF</a> : <Photo src={m.url} alt={m.name} sizes="200px" className="aspect-square" />}<div className="flex flex-col gap-1 p-2.5 text-xs"><span className="truncate font-semibold">{m.name}</span><span className="text-mute">{Math.ceil(m.bytes / 1024)} KB · {shortDate(m.createdAt)}</span><CopyLink url={m.url} /></div></Card>)}
      </div>
    </>
  );
}
