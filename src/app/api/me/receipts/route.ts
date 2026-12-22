import { getUser } from "@/lib/auth";
import { listDonations } from "@/lib/donations";
import { financialYear } from "@/lib/format";
import { receiptPdf } from "@/lib/receipt-pdf";

/** Every receipt of one financial year in a single PDF. */
export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return new Response("Log in first", { status: 401 });
  const fy = new URL(req.url).searchParams.get("fy") ?? "";
  const list = (await listDonations(user.id)).filter((d) => d.paidAt && financialYear(d.paidAt) === fy);
  if (!/^\d{4}-\d{2}$/.test(fy) || !list.length) return new Response("No receipts for this year", { status: 404 });
  return new Response(new Uint8Array(await receiptPdf(list)), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="receipts-${fy}.pdf"`, "Cache-Control": "private, no-store" },
  });
}
