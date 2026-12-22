import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getEvent } from "@/lib/content";
import { getSupporters } from "@/lib/event-stats";
import type { SupporterTab } from "@/lib/types";

const tabs: SupporterTab[] = ["donors", "volunteers", "items"];

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug);
  const q = new URL(req.url).searchParams;
  const tab = q.get("tab") as SupporterTab;
  if (!event || !tabs.includes(tab)) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const user = await getUser();
  const page = await getSupporters(event, tab, { offset: Math.max(0, Number(q.get("cursor")) || 0), q: (q.get("q") ?? "").slice(0, 60), userId: user?.id });
  // Contains "this is you" for signed-in people, so it is never shared.
  return NextResponse.json(page, { headers: { "Cache-Control": user ? "private, no-store" : "public, max-age=0, s-maxage=60" } });
}
