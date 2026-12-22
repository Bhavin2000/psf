import { readLocalFile } from "@/lib/media";

/** Local uploads only. In production files come straight from Cloudflare R2. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const f = await readLocalFile((await params).name);
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.bytes), { headers: { "Content-Type": f.type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
