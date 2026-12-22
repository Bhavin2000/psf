import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { MAX_BYTES, sniff, storeFile, typeOf } from "@/lib/media";
import { allow } from "@/lib/rate-limit";
import { staff } from "@/lib/staff";

/** Photos, bills and PDFs from /admin and /field. */
export async function POST(req: Request) {
  const user = await staff("volunteer");
  if (!user) return NextResponse.json({ error: "Log in first" }, { status: 403 });
  if (!(await allow("upload", 60))) return NextResponse.json({ error: "Too many uploads. Wait a minute." }, { status: 429 });
  if (Number(req.headers.get("content-length")) > MAX_BYTES + 10_000) return NextResponse.json({ error: "The file is over 10 MB." }, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return NextResponse.json({ error: "Pick a file under 10 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) return NextResponse.json({ error: "Use a JPG, PNG, WebP or PDF file." }, { status: 400 });
  const url = await storeFile(bytes, ext);
  await (await getDb()).insert(media).values({ url, name: file.name.slice(0, 200), type: typeOf(ext), bytes: file.size, uploadedBy: user.id });
  return NextResponse.json({ url });
}
