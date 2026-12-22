import { and, count, eq, notInArray, sum } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { getImpact } from "@/lib/content";
import { getDb } from "@/lib/db";
import { donations, volunteerSignups } from "@/lib/db/schema";
import { isLocal } from "@/lib/env";

/** Site-wide totals for the home and About pages: content plus everything given through the website. */
export async function GET() {
  await connection(); // counted per request, never at build time
  const db = await getDb();
  const [base, [money], [vols]] = await Promise.all([
    getImpact(),
    db.select({ paise: sum(donations.amountPaise) }).from(donations).where(and(eq(donations.status, "paid"), isLocal ? undefined : eq(donations.isTest, false))),
    db.select({ n: count() }).from(volunteerSignups).where(notInArray(volunteerSignups.status, ["cancelled", "no_show"])),
  ]);
  return NextResponse.json({ raised: base.raised + Math.round(Number(money.paise ?? 0) / 100), volunteers: base.volunteers + vols.n }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
}
