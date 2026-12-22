"use client";

import { useTranslations } from "next-intl";
import useSWR from "swr";
import { fetcher, useEventStats } from "@/lib/client/use-event-stats";
import { percent, rupees, rupeesShort } from "@/lib/format";
import type { EventStats } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Pill, Progress, Row } from "../ui/primitives";

type P = { slug: string; initial: EventStats };
const bold = (c: React.ReactNode) => <b className="text-ink">{c}</b>;

/** Progress bar with "₹12,400 of ₹40,000 · 18 donors" */
export function LiveMoney({ slug, initial, goal }: P & { goal: number }) {
  const t = useTranslations("common");
  const s = useEventStats(slug, initial);
  return (
    <div className="flex flex-col gap-2.5">
      <Progress value={percent(s.raised, goal)} />
      <div className="flex justify-between gap-3 text-sm text-mute"><span>{t.rich("ofGoal", { b: bold, raised: rupees(s.raised), goal: rupees(goal) })}</span><span>{t("donors", { n: s.donors })}</span></div>
    </div>
  );
}

export function LiveStillNeeded({ slug, initial, goal }: P & { goal: number }) {
  const t = useTranslations("event");
  const left = goal - useEventStats(slug, initial).raised;
  return <>{left > 0 ? t("stillNeeded", { amount: rupees(left) }) : t("goalMet")}</>;
}

export function LiveRaisedOf({ slug, initial, goal }: P & { goal: number }) {
  const t = useTranslations("event");
  return <>{t("raisedOf", { raised: rupees(useEventStats(slug, initial).raised), goal: rupees(goal) })}</>;
}

export function LiveNeeds({ slug, initial, goal, hasItems, spots }: P & { goal: number; hasItems: boolean; spots: number }) {
  const t = useTranslations("events");
  const s = useEventStats(slug, initial);
  const left = Math.max(0, spots - s.volunteers);
  return (
    <div className="flex flex-wrap gap-1.5">
      {s.raised < goal && <Pill tone="sand">{t("needsMoney")}</Pill>}
      {hasItems && <Pill tone="sand">{t("needsItems")}</Pill>}
      {left > 0 && <Pill tone="sand">{t("spotsLeft", { n: left })}</Pill>}
    </div>
  );
}

export function LiveItems({ slug, initial, items }: P & { items: { key: string; name: string; needed: number }[] }) {
  const t = useTranslations("event");
  const s = useEventStats(slug, initial);
  return (
    <div>
      {items.map((i) => {
        const n = Math.min(i.needed, s.items[i.key] ?? 0);
        return (
          <div key={i.key} className="flex flex-col gap-1.5 border-b border-hair py-2.5">
            <div className="flex justify-between text-sm"><b>{i.name}</b><span className="text-mute">{t.rich("of", { b: bold, n, total: i.needed })}</span></div>
            <Progress value={percent(n, i.needed)} />
          </div>
        );
      })}
    </div>
  );
}

export function LiveSpots({ slug, initial, spots }: P & { spots: number }) {
  const t = useTranslations("event");
  const n = Math.min(spots, useEventStats(slug, initial).volunteers);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-sm"><b>{t("filled", { n, total: spots })}</b><span className="text-mute">{t("left", { n: spots - n })}</span></div>
      <Progress value={percent(n, spots)} />
    </div>
  );
}

/** "Raised ₹32,000 · Spent ₹30,500" with a bar */
export function LiveRaisedSpent({ slug, initial, spent, big }: P & { spent: number; big?: boolean }) {
  const t = useTranslations("common");
  const { raised } = useEventStats(slug, initial);
  const n = cn("text-ink", big && "text-lg");
  return (
    <div className={cn("flex flex-col", big ? "gap-2.5" : "gap-2")}>
      <div className="flex justify-between text-sm text-mute"><span>{t("raised")} <b className={n}>{rupees(raised)}</b></span><span>{t("spent")} <b className={n}>{rupees(spent)}</b></span></div>
      <Progress value={percent(spent, raised)} />
    </div>
  );
}

export function LiveCarried({ slug, initial, spent }: P & { spent: number }) {
  const t = useTranslations("event");
  const left = useEventStats(slug, initial).raised - spent;
  return left > 0 ? <Row label={t("carried")}>{rupees(left)}</Row> : null;
}

export function LivePeopleCount({ slug, initial }: P) {
  const t = useTranslations("common");
  const s = useEventStats(slug, initial);
  return <>{t("donors", { n: s.donors })} · {t("volunteers", { n: s.volunteers })}</>;
}

/** Site-wide total on the home and About pages */
export function LiveImpact({ of, initial, short }: { of: "raised" | "volunteers"; initial: number; short?: boolean }) {
  const { data } = useSWR<Record<"raised" | "volunteers", number>>("/api/impact", fetcher, { revalidateOnFocus: false });
  const n = data?.[of] ?? initial;
  return <>{of === "volunteers" ? n : short ? rupeesShort(n) : rupees(n)}</>;
}
