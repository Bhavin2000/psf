import { getUser } from "@/lib/auth";
import { donationNo, getDonationFor } from "@/lib/donations";
import { receiptPdf } from "@/lib/receipt-pdf";
import { atLeast } from "@/lib/staff";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  const d = await getDonationFor(id, { userId: user?.id, admin: atLeast(user?.role, "admin"), token: new URL(req.url).searchParams.get("token") ?? undefined });
  if (!d || d.status !== "paid") return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await receiptPdf([d])), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="receipt-${donationNo(d)}.pdf"`, "Cache-Control": "private, no-store" },
  });
}
