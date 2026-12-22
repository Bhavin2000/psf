import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card, Pill } from "../ui/primitives";

export const PageHead = ({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex flex-col gap-1"><h1 className="text-2xl font-extrabold tracking-tight lg:text-[28px]">{title}</h1>{intro && <p className="max-w-180 text-sm leading-normal text-mute">{intro}</p>}</div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

/** Cells are given in the same order as `head`. Scrolls sideways inside its card on small screens. */
export function Table({ head, rows, empty = "Nothing here yet." }: { head: (string | { label: string; right: true })[]; rows: { key: string; cells: ReactNode[] }[]; empty?: string }) {
  if (!rows.length) return <Card className="p-8 text-center text-sm text-mute">{empty}</Card>;
  const right = (i: number) => typeof head[i] !== "string" && "text-right tabular-nums";
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-160 text-left text-sm">
        <thead><tr className="border-b border-line">{head.map((h, i) => <th key={i} scope="col" className={cn("whitespace-nowrap px-4 py-3 text-xs font-bold text-mute", right(i))}>{typeof h === "string" ? h : h.label}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key} className="border-b border-hair last:border-0">{r.cells.map((c, i) => <td key={i} className={cn("px-4 py-3 align-top", right(i))}>{c}</td>)}</tr>)}</tbody>
      </table>
    </Card>
  );
}

const tone: Record<string, "green" | "warm" | "sand"> = {
  upcoming: "warm", completed: "green", draft: "sand", cancelled: "sand", published: "green", scheduled: "warm", paid: "green", created: "sand", failed: "sand", refunded: "sand",
  pledged: "warm", received: "green", partly_received: "warm", joined: "warm", confirmed: "warm", attended: "green", no_show: "sand", submitted: "warm", in_review: "warm", in_poll: "warm", approved: "green", declined: "sand", done: "green", open: "green", closed: "sand", pending: "warm", rejected: "sand",
};
const label: Record<string, string> = { created: "Not finished", no_show: "Didn't come", in_review: "In review", in_poll: "In poll", submitted: "New", partly_received: "Partly received" };
export const Status = ({ value }: { value: string }) => <span className="shrink-0 self-start"><Pill tone={tone[value] ?? "sand"}>{label[value] ?? value[0].toUpperCase() + value.slice(1)}</Pill></span>;

/** Filter links that keep the other filters in the address. */
export function Filters({ path, query, name, options }: { path: string; query: Record<string, string>; name: string; options: [value: string, label: string][] }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-1.5">
      {options.map(([value, text]) => {
        const q = new URLSearchParams(Object.entries({ ...query, [name]: value, page: "" }).filter(([, v]) => v));
        const on = (query[name] ?? "") === value;
        return <Link key={value} href={`${path}${q.size ? `?${q}` : ""}`} aria-current={on ? "true" : undefined} className={cn("flex min-h-9 items-center rounded-full border px-3.5 text-[13px] font-bold", on ? "border-brand bg-brand text-white" : "border-field bg-white hover:border-ink")}>{text}</Link>;
      })}
    </div>
  );
}

export const Kpi = ({ label: text, value, note, href }: { label: string; value: ReactNode; note?: ReactNode; href?: string }) => {
  const body = <><span className="text-[13px] font-semibold text-mute">{text}</span><b className="text-2xl font-extrabold tracking-tight lg:text-[28px]">{value}</b>{note && <span className="text-xs text-mute">{note}</span>}</>;
  const box = "flex flex-col gap-0.5 rounded-[18px] border border-line bg-white p-4";
  return href ? <Link href={href} className={`${box} hover:border-brand`}>{body}</Link> : <div className={box}>{body}</div>;
};

/** "▲ 20% vs the 30 days before". Neutral wording: it's up to the reader whether up is good. */
export function Change({ now, before, days }: { now: number; before: number; days: number }) {
  if (!before) return <>{now ? "No visits to compare with yet" : `None in the ${days} days before either`}</>;
  const p = Math.round(((now - before) / before) * 100);
  return <>{p === 0 ? "Same as" : `${p > 0 ? "▲" : "▼"} ${Math.abs(p)}% vs`} the {days} days before</>;
}

export const Box = ({ title, note, children, className }: { title: string; note?: ReactNode; children: ReactNode; className?: string }) => (
  <Card className={cn("flex min-w-0 flex-col gap-4 p-4.5 lg:p-6", className)}><div className="flex flex-col gap-0.5"><h2 className="text-base font-extrabold">{title}</h2>{note && <p className="text-[13px] leading-normal text-mute">{note}</p>}</div>{children}</Card>
);
