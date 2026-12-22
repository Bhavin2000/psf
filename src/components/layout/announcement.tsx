"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEventStats } from "@/lib/client/use-event-stats";
import { rupees } from "@/lib/format";
import type { EventStats } from "@/lib/types";

export function Announcement({ slug, title, date, goal, spots, initial }: { slug: string; title: string; date: string; goal: number; spots: number; initial: EventStats }) {
  const t = useTranslations("nav");
  const s = useEventStats(slug, initial);
  return (
    <Link href={`/events/${slug}`} className="flex min-h-9 items-center justify-center gap-2 bg-night px-3 py-1.5 text-center text-xs font-semibold text-white lg:min-h-10 lg:gap-3 lg:text-[13px]">
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#7fd3a0]" />
      <span className="lg:hidden">{t("upNextShort", { title, left: rupees(Math.max(0, goal - s.raised)) })}</span>
      <span className="hidden lg:inline">{t("upNext", { title, date, raised: rupees(s.raised), goal: rupees(goal), spots: Math.max(0, spots - s.volunteers) })}</span>
      <b className="font-extrabold text-brand-mist"><span className="lg:hidden">{t("help")}</span><span className="hidden lg:inline">{t("seeHow")}</span> →</b>
    </Link>
  );
}
