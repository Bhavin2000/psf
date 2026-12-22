import { asc } from "drizzle-orm";
import { FaqEditor } from "@/components/admin/faq-editor";
import { PageHead } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contentFaqs } from "@/lib/db/schema";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "FAQ" };
export default async function FaqAdmin() {
  await requirePage("editor");
  const rows = await (await getDb()).select().from(contentFaqs).orderBy(asc(contentFaqs.sort));
  return <><PageHead title="FAQ" /><FaqEditor initial={rows.map(({ data, published }) => ({ data, published }))} /></>;
}
