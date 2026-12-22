import { NextResponse } from "next/server";
import { getEvent } from "@/lib/content";
import { getEventStats } from "@/lib/event-stats";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug);
  if (!event) return NextResponse.json({ error: "notFound" }, { status: 404 });
  // Shared caches may hold it for a minute; browsers always ask again.
  return NextResponse.json(await getEventStats(event), { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
}
