import { BarList, CompareLines } from "@/components/admin/charts";
import { Box, Change, Filters, Kpi, PageHead } from "@/components/admin/ui";
import { analyticsReport, ranges } from "@/lib/analytics/report";
import { shortDate } from "@/lib/format";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Analytics" };
const named = (names: Record<string, string>) => (r: { label: string | null; count: number }) => ({ label: names[r.label ?? ""] ?? r.label ?? "Unknown", value: r.count });

export default async function Analytics({ searchParams }: PageProps<"/admin/analytics">) {
  await requirePage("editor");
  const asked = Number((await searchParams).days);
  const days = ranges.find((r) => r === asked) ?? 30;
  const r = await analyticsReport(days);
  const kpi = (label: string, v: { now: number; before: number }) => <Kpi label={label} value={v.now.toLocaleString("en-IN")} note={<Change {...v} days={days} />} />;
  const { opened, started, paid } = r.funnel;
  const share = (n: number, of: number) => (of ? ` · ${Math.round((n / of) * 100)}% of the step before` : "");
  return (
    <>
      <PageHead title="Analytics" intro="Totals count everyone, without knowing who they are. “Visitors” counts only people who allowed it in the banner, so the real number is higher. Your team’s own visits are left out." />
      <Filters path="/admin/analytics" query={{ days: days === 30 ? "" : String(days) }} name="days" options={ranges.map((d) => [d === 30 ? "" : String(d), `${d} days`])} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{kpi("Visitors", r.visitors)}{kpi("Page views", r.views)}{kpi("Donations", paid)}{kpi("Shares", r.shares)}</div>
      <Box title="Page views per day" note={`${shortDate(r.start)} to ${shortDate(r.end)}`}><CompareLines now={`Last ${days} days`} before={`${days} days before`} points={r.series.map((p) => ({ label: shortDate(p.day), now: p.now, before: p.before }))} /></Box>
      <div className="grid gap-4 lg:grid-cols-2">
        <Box title="From donate page to donation"><BarList rows={[{ label: "Opened the donate page", value: opened.now }, { label: `Went to payment${share(started.now, opened.now)}`, value: started.now }, { label: `Paid${share(paid.now, started.now)}`, value: paid.now }]} /></Box>
        <Box title="Other ways of helping"><BarList rows={[{ label: "Pledged items", value: r.pledges.now }, { label: "Joined as volunteer", value: r.volunteers.now }]} /></Box>
        <Box title="Most opened pages"><BarList rows={r.paths.map(named({ "/": "Home" }))} /></Box>
        <Box title="Stories read to the end"><BarList rows={r.stories.map(named({}))} /></Box>
        <Box title="Where visitors come from"><BarList rows={r.sources.map(named({ direct: "Direct or unknown" }))} /></Box>
        <Box title="Language"><BarList rows={r.locales.map(named({ en: "English", hi: "Hindi", mr: "Marathi" }))} /></Box>
        <Box title="Device"><BarList rows={r.devices.map(named({ mobile: "Phone", desktop: "Computer", tablet: "Tablet" }))} /></Box>
      </div>
    </>
  );
}
