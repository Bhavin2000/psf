import Link from "next/link";
import { BarList, Columns } from "@/components/admin/charts";
import { Box, Filters, Kpi, PageHead, Table } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { moneyReport } from "@/lib/admin/reports";
import { financialYear, methodLabel, rupees } from "@/lib/format";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "Reports" };

export default async function Reports({ searchParams }: PageProps<"/admin/reports">) {
  await requirePage("admin");
  const asked = String((await searchParams).fy ?? "");
  const now = financialYear(new Date());
  const fy = /^\d{4}-\d{2}$/.test(asked) ? asked : now;
  const [r, site] = await Promise.all([moneyReport(fy), getSite()]);
  const file = (name: string, text: string) => <a key={name} href={`/api/admin/exports/${name}?fy=${fy}`} className={buttonClass({ variant: "secondary", size: "sm" })}>{text}</a>;
  return (
    <>
      <PageHead title="Reports" intro="Money that came through the website, by financial year (April to March). Cash and bank transfers appear only in the drives table." />
      <Filters path="/admin/reports" query={{ fy: fy === now ? "" : fy }} name="fy" options={r.years.map((y) => [y === now ? "" : y, y])} />
      {r.tests > 0 && <p className="rounded-xl bg-warm p-3 text-sm font-semibold text-warm-ink">{r.tests} of these are test donations. No money moved for them.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Kpi label="Donated online" value={rupees(r.total)} /><Kpi label="Donations" value={r.count} note={r.count ? `${rupees(Math.round(r.total / r.count))} on average` : undefined} /><Kpi label="First-time donors" value={r.fresh} /><Kpi label="Returning donors" value={r.returning} note="Gave in an earlier year too" /></div>
      <Box title="By month"><Columns money measure="Donated" points={r.months} /></Box>
      <div className="grid gap-4 lg:grid-cols-2"><Box title="By drive"><BarList money rows={r.byEvent} /></Box><Box title="By payment method"><BarList money rows={r.byMethod.map((m) => ({ ...m, label: methodLabel(m.label) }))} /></Box></div>
      <h2 className="mt-2 text-lg font-extrabold">Raised and spent, all years</h2>
      <Table head={["Drive", { label: "Online", right: true }, { label: "Offline", right: true }, { label: "Spent", right: true }, { label: "Left", right: true }]} rows={r.drives.map((d) => ({ key: d.slug, cells: [<Link key="a" href={`/admin/events/${d.slug}`} className="font-bold text-brand">{d.title}</Link>, rupees(d.online), rupees(d.offline), rupees(d.spent), d.left < 0 ? `−${rupees(-d.left)}` : rupees(d.left)] }))} />
      <Box title="Download for Excel" note="Files with PAN and addresses are personal data. Every download is recorded in History.">
        <div className="flex flex-wrap gap-2">{file("donations", `Donations ${fy}`)}{site.has80G && file("80g", `80G list for Form 10BD ${fy}`)}{file("expenses", "Expenses, all drives")}{file("pledges", "Item pledges")}</div>
      </Box>
    </>
  );
}
