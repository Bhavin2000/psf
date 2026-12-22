import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { purgeEdge } from "@/lib/publish";
import { hasSecret } from "@/lib/secret";

/** { "paths": ["/events/winter-drive"] } or { "paths": ["*"] }, without the language. Every page is rebuilt; `paths` are cleared at Cloudflare too. Called at every start (see instrumentation.ts); admin saves do this by themselves. */
export async function POST(req: Request) {
  if (!hasSecret(req, process.env.PURGE_SECRET)) return NextResponse.json({ error: "Wrong or missing secret" }, { status: 401 });
  const p = z.object({ paths: z.array(z.string().regex(/^(\*|(\/[a-z0-9-]*)+)$/)).max(100) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Send { "paths": ["/events", "*"] }' }, { status: 400 });
  for (const tag of ["events", "posts", "faqs", "polls", "site"]) revalidateTag(tag, { expire: 0 });
  purgeEdge(p.data.paths);
  return NextResponse.json({ queued: p.data.paths });
}
