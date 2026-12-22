"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useEventStats } from "@/lib/client/use-event-stats";
import { cn } from "@/lib/cn";
import type { EventStats, SupporterTab } from "@/lib/types";
import { useDrawer } from "../ui/drawer";
import { AvatarStack } from "../ui/primitives";

const PeopleDrawer = dynamic(() => import("./people-drawer"), { ssr: false });

type Props = { slug: string; title: string; initial: EventStats; faces: string[]; tab?: SupporterTab; className?: string; children?: ReactNode };

/** "42 donors, 9 item givers and 25 volunteers · See all", opens the list. */
export function PeopleButton({ slug, title, initial, faces, tab, className, children }: Props) {
  const t = useTranslations();
  const d = useDrawer();
  const s = useEventStats(slug, initial);
  return (
    <>
      <button type="button" onClick={d.show} aria-haspopup="dialog" className={cn("flex min-h-11 items-center gap-2.5 text-left text-sm leading-snug", className)}>
        {children ?? (
          <>
            <AvatarStack people={faces} />
            <span>
              {t.rich("event.people", { b: (c) => <b>{c}</b>, donors: t("common.donors", { n: s.donors }), givers: t("common.itemGivers", { n: s.itemGivers }), volunteers: t("common.volunteers", { n: s.volunteers }) })}
              {" · "}<b className="underline underline-offset-3">{t("common.seeAll")}</b>
            </span>
          </>
        )}
      </button>
      {d.used && <PeopleDrawer key={d.count} open={d.open} onClose={d.hide} slug={slug} title={title} stats={s} startTab={tab} />}
    </>
  );
}
