import { desc } from "drizzle-orm";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action";
import { PageHead, Table } from "@/components/admin/ui";
import { restoreVersion } from "@/lib/admin/content";
import { getDb } from "@/lib/db";
import { auditLog } from "@/lib/db/schema";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "History" };
const when = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const PER_PAGE = 50;
const restorable = ["event", "post", "faq", "settings"];

export default async function History({ searchParams }: PageProps<"/admin/audit">) {
  await requirePage("admin");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const rows = await (await getDb()).select().from(auditLog).orderBy(desc(auditLog.id)).limit(PER_PAGE + 1).offset((page - 1) * PER_PAGE);
  return (
    <>
      <PageHead title="History" intro="Who changed what. “Undo” puts back the content from just before that change, including for deleted events and stories. Later changes to the same page are replaced too, and can be undone the same way." />
      <Table head={["When", "Who", "What", ""]} empty="No changes yet." rows={rows.slice(0, PER_PAGE).map((r) => ({ key: String(r.id), cells: [
        <span key="w" className="whitespace-nowrap">{when.format(r.at)}</span>, r.who, <span key="a" className="flex flex-col"><b className="first-letter:uppercase">{r.action} {r.entity}</b><span className="max-w-90 truncate text-mute">{r.entityId}</span></span>,
        r.before && restorable.includes(r.entity) ? <ActionButton key="r" confirm="Put back the version before this?" action={restoreVersion.bind(null, r.id)}>Undo</ActionButton> : "",
      ] }))} />
      <span className="flex justify-end gap-4 text-sm font-bold text-brand">{page > 1 && <Link href={`/admin/audit?page=${page - 1}`}>Newer</Link>}{rows.length > PER_PAGE && <Link href={`/admin/audit?page=${page + 1}`}>Older</Link>}</span>
    </>
  );
}
