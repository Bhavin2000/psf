"use client";

import { useDeferredValue, useState } from "react";
import { useTranslations } from "next-intl";
import useSWRInfinite from "swr/infinite";
import { fetcher } from "@/lib/client/use-event-stats";
import { track } from "@/lib/client/track";
import type { EventStats, SupportersPage, SupporterTab } from "@/lib/types";
import { Button } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { FormError, Tabs } from "../ui/form";
import { Search } from "../ui/icons";
import { Avatar, Skeleton } from "../ui/primitives";

const letters = (name: string) => (name ? name.split(" ").map((p) => [...p][0]).join("").slice(0, 2).toUpperCase() : "?");

export default function PeopleDrawer({ open, onClose, slug, title, stats, startTab = "donors" }: { open: boolean; onClose: () => void; slug: string; title: string; stats: EventStats; startTab?: SupporterTab }) {
  const t = useTranslations("people");
  const common = useTranslations("common");
  const roles = useTranslations("roles");
  const [tab, setTab] = useState<SupporterTab>(startTab);
  const [q, setQ] = useState("");
  const query = useDeferredValue(q);
  const totals = { donors: stats.donors, volunteers: stats.volunteers, items: stats.itemGivers };

  const { data, error, isLoading, setSize, isValidating, mutate } = useSWRInfinite<SupportersPage>(
    (i, prev) => (prev && prev.next === null ? null : `/api/events/${slug}/supporters?${new URLSearchParams({ tab, q: query, cursor: String(prev?.next ?? i) })}`),
    fetcher, { revalidateFirstPage: false },
  );
  const people = data?.flatMap((p) => p.people) ?? [];
  const last = data?.at(-1);
  const unnamed = !query && last?.next === null ? totals[tab] - last.named : 0;

  return (
    <Drawer open={open} onClose={onClose} title={t("title")} subtitle={title}>
      <Tabs label={t("title")} value={tab} onChange={(v) => { track("tab_view", v); setTab(v); setQ(""); }} tabs={(["donors", "volunteers", "items"] as const).map((v) => ({ value: v, label: `${t(v)} ${totals[v]}` }))} />
      <label className="field flex shrink-0 items-center gap-2 text-mute focus-within:border-brand">
        <Search size={18} /><span className="sr-only">{t("search")}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="min-w-0 flex-1 bg-transparent py-2.5 text-ink outline-none" />
      </label>
      <div role="tabpanel" className="min-h-64 lg:min-h-0">
        {error && <div className="flex flex-col gap-3"><FormError error="network" /><Button variant="secondary" onClick={() => mutate()}>{common("retry")}</Button></div>}
        {isLoading && <div role="status" className="flex flex-col gap-3 pt-2"><span className="sr-only">{common("loading")}</span>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>}
        <ul>
          {people.map((p, i) => (
            <li key={i} className="flex items-center gap-3 border-b border-hair py-2.5">
              <Avatar text={letters(p.name)} index={i} className="size-10.5 text-sm" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <b className="text-[15px]">{p.name || common("anonymous")}</b>
                <span className="text-xs text-mute">{p.roles ? p.roles.map((r) => (roles.has(r as "pack") ? roles(r as "pack") : r)).join(", ") : p.sub || (p.name ? "" : t("private"))}</span>
              </span>
              {p.isYou && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-extrabold text-white">{t("you")}</span>}
            </li>
          ))}
        </ul>
        {data && !people.length && <p className="my-6 text-center text-sm text-mute">{t(query ? "none" : "empty")}</p>}
        {last?.next != null && <Button variant="secondary" size="sm" className="mt-4 w-full" disabled={isValidating} onClick={() => setSize((n) => n + 1)}>{t("more")}</Button>}
        {unnamed > 0 && <p className="mt-4 text-center text-[13px] text-mute">{t("others", { n: unnamed })}</p>}
      </div>
    </Drawer>
  );
}
