import { desc } from "drizzle-orm";
import Link from "next/link";
import { ButtonLink } from "@/components/admin/link";
import { PageHead, Status, Table } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contentPosts } from "@/lib/db/schema";
import { longDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Blog" };

export default async function BlogAdmin() {
  await requirePage("editor");
  const rows = await (await getDb()).select().from(contentPosts).orderBy(desc(contentPosts.publishAt));
  const names = { drive: "Drive stories", vol: "Volunteer voices", upd: "Updates" };
  return (
    <>
      <PageHead title="Blog"><ButtonLink href="/admin/blog/new">New story</ButtonLink></PageHead>
      <Table head={["Story", "Category", "Date", "Status", "To do"]} empty="No stories yet."
        rows={rows.map((r) => ({ key: r.slug, cells: [<Link key="a" href={`/admin/blog/${r.slug}`} className="font-bold text-brand">{r.data.title.en}</Link>, names[r.data.category], <span key="d" className="whitespace-nowrap">{longDate(r.data.date)}</span>, <Status key="s" value={r.status === "published" && r.publishAt > new Date() ? "scheduled" : r.status} />, <span key="t" className="text-mute">{[!r.data.title.hi || !r.data.title.mr || !r.data.body.hi || !r.data.body.mr ? "translate" : "", r.data.cover ? "" : "main photo"].filter(Boolean).join(", ") || "—"}</span>] }))} />
    </>
  );
}
