import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { pollResult } from "@/lib/polls";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  const result = await pollResult((await params).id, user?.id);
  return result ? NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } }) : NextResponse.json({ error: "notFound" }, { status: 404 });
}
