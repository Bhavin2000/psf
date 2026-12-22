"use client";

import { useState, type ReactNode } from "react";

const nice = (max: number) => {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 6, 8, 10].map((m) => m * p).find((v) => v >= max)!;
};
const fmt = (n: number, money?: boolean) => (money ? "₹" : "") + n.toLocaleString("en-IN");
const TableView = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <details className="text-[13px]"><summary className="min-h-8 font-semibold text-brand">Show as table</summary>
    <div className="mt-2 max-h-64 overflow-auto"><table className="w-full text-left"><thead><tr>{head.map((h) => <th key={h} className="py-1.5 pr-3 text-xs text-mute">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t border-hair">{r.map((c, k) => <td key={k} className="py-1.5 pr-3 tabular-nums">{c}</td>)}</tr>)}</tbody></table></div>
  </details>
);

type Point = { label: string; now: number; before: number };

/** This period as a line, the period before as a quiet dashed one, on one scale. */
export function CompareLines({ points, now, before }: { points: Point[]; now: string; before: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = nice(Math.max(1, ...points.flatMap((p) => [p.now, p.before])));
  const last = points.length - 1;
  // Percent of the plot area, so the lines stretch with the card while text keeps its size.
  const x = (i: number) => (last ? (i / last) * 100 : 0);
  const y = (v: number) => (1 - v / max) * 100;
  const line = (k: "now" | "before") => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(p[k]).toFixed(2)}`).join("");
  const p = at === null ? null : points[at];
  const dot = (v: number, color: string) => <span className={`absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-white ${color}`} style={{ left: `${x(at!)}%`, top: `${y(v)}%` }} />;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute"><span className="flex items-center gap-1.5"><span className="h-0.5 w-5 bg-brand" />{now}</span><span className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-[#9a9d97]" />{before}</span></div>
      <div className="flex h-56 gap-2 pt-2 text-xs text-mute">
        <div className="-my-2 flex flex-col justify-between pb-6 text-right"><span>{fmt(max)}</span><span>{fmt(max / 2)}</span><span>0</span></div>
        <div className="flex min-w-0 flex-1 flex-col pr-1.5">
          <div className="relative min-h-0 flex-1" onPointerLeave={() => setAt(null)} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last)))); }}>
            <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">{[0, 1, 2].map((i) => <span key={i} className="border-t border-line" />)}</div>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${now} compared with ${before}`} className="absolute inset-0 size-full overflow-visible">
              <path d={line("before")} fill="none" stroke="#9a9d97" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
              <path d={line("now")} fill="none" stroke="#1f6b45" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {p && <><span className="absolute inset-y-0 border-l border-ink/25" style={{ left: `${x(at!)}%` }} />{dot(p.before, "bg-[#9a9d97]")}{dot(p.now, "bg-brand")}
              <div className="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-lg bg-night px-3 py-2 text-white" style={{ left: `${x(at!)}%`, transform: `translateX(${at! > last / 2 ? "calc(-100% - 12px)" : "12px"})` }}><b>{p.label}</b><br />{now}: {fmt(p.now)}<br />{before}: {fmt(p.before)}</div></>}
          </div>
          <div className="flex h-6 items-end justify-between"><span>{points[0].label}</span><span>{points[Math.floor(last / 2)].label}</span><span>{points[last].label}</span></div>
        </div>
      </div>
      <TableView head={["Day", now, before]} rows={points.map((q) => [q.label, fmt(q.now), fmt(q.before)])} />
    </div>
  );
}

/** Upright bars over time, one measure. */
export function Columns({ points, measure, money }: { points: { label: string; value: number }[]; measure: string; money?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const max = nice(Math.max(1, ...points.map((p) => p.value)));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-52 items-stretch gap-2">
        <div className="flex flex-col justify-between pb-6 text-right text-xs text-mute"><span>{fmt(max, money)}</span><span>{fmt(max / 2, money)}</span><span>0</span></div>
        <div className="relative flex min-w-0 flex-1 gap-0.5" onPointerLeave={() => setAt(null)}>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between">{[0, 1, 2].map((i) => <span key={i} className="border-t border-line" />)}</div>
          {points.map((p, i) => (
            <div key={p.label} className="relative flex min-w-0 flex-1 flex-col" onPointerEnter={() => setAt(i)}>
              <div className="flex flex-1 items-end justify-center"><span className={`w-full max-w-10 rounded-t bg-brand ${at !== null && at !== i ? "opacity-50" : ""}`} style={{ height: `${(p.value / max) * 100}%` }} /></div>
              <span className="h-6 truncate pt-1.5 text-center text-xs text-mute">{p.label}</span>
              {at === i && <div className="pointer-events-none absolute bottom-full left-1/2 z-10 -translate-x-1/2 translate-y-10 whitespace-nowrap rounded-lg bg-night px-3 py-2 text-xs text-white"><b>{p.label}</b><br />{fmt(p.value, money)}</div>}
            </div>
          ))}
        </div>
      </div>
      <TableView head={["Month", measure]} rows={points.map((p) => [p.label, fmt(p.value, money)])} />
    </div>
  );
}

/** Ranked list with a bar behind each number. Every value is written out, so it needs no hover. */
export function BarList({ rows, money, empty = "No data in this period." }: { rows: { label: string; value: number }[]; money?: boolean; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-mute">{empty}</p>;
  return <ul className="flex flex-col gap-2.5">{rows.map((r) => <li key={r.label} className="flex flex-col gap-1"><span className="flex justify-between gap-3 text-sm"><span className="truncate">{r.label}</span><b className="tabular-nums">{fmt(r.value, money)}</b></span><span aria-hidden="true" className="h-1.5 rounded-r bg-brand" style={{ width: `${(r.value / max) * 100}%` }} /></li>)}</ul>;
}
