import "server-only";
import { asc, eq } from "drizzle-orm";
import { spentOn } from "../content";
import { getDb } from "../db";
import { donations } from "../db/schema";
import { financialYear } from "../format";
import { eventMap } from "./queries";

const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" });

/** Every number on /admin/reports for one financial year ("2026-27"). */
export async function moneyReport(fy: string) {
  const [paid, events] = await Promise.all([(await getDb()).select().from(donations).where(eq(donations.status, "paid")).orderBy(asc(donations.paidAt)), eventMap()]);
  const rows = paid.map((d) => ({ ...d, rs: d.amountPaise / 100, fy: financialYear(d.paidAt!), month: month.format(d.paidAt!) }));
  const mine = rows.filter((r) => r.fy === fy);
  const start = Number(fy.slice(0, 4));
  const firstGift = new Map<string, string>();
  for (const r of rows) if (!firstGift.has(r.donorEmail)) firstGift.set(r.donorEmail, r.fy);
  const donors = new Set(mine.map((r) => r.donorEmail));
  const returning = [...donors].filter((e) => firstGift.get(e) !== fy).length;
  const sum = (list: typeof rows) => list.reduce((a, r) => a + r.rs, 0);
  const group = (key: (r: (typeof rows)[number]) => string) => [...Map.groupBy(mine, key)].map(([label, list]) => ({ label, value: sum(list) })).sort((a, b) => b.value - a.value);
  return {
    years: [...new Set([financialYear(new Date()), ...rows.map((r) => r.fy)])].sort().reverse(),
    total: sum(mine), count: mine.length, donors: donors.size, returning, fresh: donors.size - returning, tests: mine.filter((r) => r.isTest).length,
    months: Array.from({ length: 12 }, (_, i) => { const y = i < 9 ? start : start + 1, m = String(((i + 3) % 12) + 1).padStart(2, "0"); return { label: new Date(`${y}-${m}-15`).toLocaleString("en-IN", { month: "short" }), value: sum(mine.filter((r) => r.month === `${y}-${m}`)) }; }),
    byEvent: group((r) => (r.eventSlug ? (events.get(r.eventSlug)?.title.en ?? r.eventSlug) : "General fund")), byMethod: group((r) => r.method ?? "Unknown"),
    /** All years together: a drive's money can arrive and be spent on both sides of 31 March. */
    drives: [...events.values()].filter((e) => e.status !== "draft").sort((a, b) => b.date.localeCompare(a.date)).map((e) => {
      const online = sum(rows.filter((r) => r.eventSlug === e.slug)), spent = spentOn(e);
      return { slug: e.slug, title: e.title.en, online, offline: e.offline.raised, spent, left: online + e.offline.raised - spent };
    }),
  };
}
