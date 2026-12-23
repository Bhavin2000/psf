import { connection } from "next/server";

/** For Fly: 503 until the pages have been refreshed after a start. Never asks the database, so that Neon can sleep. */
export async function GET() {
  await connection();
  const ready = process.env.NODE_ENV !== "production" || process.env.PAGES_FRESH === "1";
  return new Response(ready ? "ok" : "starting", { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
