import { desc } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action";
import { Filters, PageHead, Table } from "@/components/admin/ui";
import { setMessageHandled } from "@/lib/admin/operations";
import { getDb } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Messages" };
const wants: Record<string, string> = { days: "Drive days", photo: "Photos & videos", social: "Social media", teach: "Teaching kids" };

export default async function Messages({ searchParams }: PageProps<"/admin/messages">) {
  await requirePage("editor");
  const show = (await searchParams).show === "done" ? "done" : "";
  const rows = (await (await getDb()).select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(500)).filter((m) => m.handled === (show === "done"));
  return (
    <>
      <PageHead title="Messages" intro="People who filled in “Sign up to volunteer”. They left their number so that you can WhatsApp them." />
      <Filters path="/admin/messages" query={{ show }} name="show" options={[["", "New"], ["done", "Handled"]]} />
      <Table head={["Name", "WhatsApp", "Area", "Can help with", "Sent", ""]} empty="No messages here."
        rows={rows.map((m) => ({ key: m.id, cells: [<b key="n">{m.name}</b>, <a key="p" href={`https://wa.me/91${m.phone}`} target="_blank" rel="noopener" className="font-bold text-brand">{m.phone}</a>, m.area ?? "—", m.interests.map((i) => wants[i]).join(", "), shortDate(m.createdAt), <ActionButton key="a" action={setMessageHandled.bind(null, m.id, !m.handled)}>{m.handled ? "Move back" : "Mark handled"}</ActionButton>] }))} />
    </>
  );
}
