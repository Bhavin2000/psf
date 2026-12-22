"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { RoleKey } from "@/content/types";
import type { EventStats } from "@/lib/types";
import { Button, ButtonLink } from "../ui/button";
import { useDrawer } from "../ui/drawer";
import { Box, Rupee, UserCheck } from "../ui/icons";
import { Card, Eyebrow, IconTile } from "../ui/primitives";
import { LiveItems, LiveMoney, LiveSpots, LiveStillNeeded } from "./live";

const PledgeDrawer = dynamic(() => import("./pledge-drawer"), { ssr: false });
const VolunteerDrawer = dynamic(() => import("./volunteer-drawer"), { ssr: false });

/** An upcoming event with its texts already in the visitor's language. */
export type DriveView = {
  slug: string; title: string; date: string; dateText: string; goal: number; place: string; venue: string; start: string; end: string; halfEnd: string; when: string;
  spots: number; roles: RoleKey[]; items: { key: string; name: string; needed: number }[]; dropOffBy: string; pickupArea: string; itemsRule: string; initial: EventStats;
};

const Way = ({ icon, eyebrow, title, children }: { icon: ReactNode; eyebrow: string; title: ReactNode; children: ReactNode }) => (
  <Card className="flex flex-col gap-3 p-4.5 lg:p-6.5">
    <div className="flex items-center gap-3"><IconTile>{icon}</IconTile><span className="flex flex-col gap-0.5"><Eyebrow>{eyebrow}</Eyebrow><b className="text-[17px] font-extrabold">{title}</b></span></div>
    {children}
  </Card>
);

export function WaysToHelp({ drive }: { drive: DriveView }) {
  const t = useTranslations("event");
  const nav = useTranslations("nav");
  const pledge = useDrawer();
  const join = useDrawer();
  const live = { slug: drive.slug, initial: drive.initial };
  return (
    <div className="grid gap-3.5 lg:grid-cols-3 lg:gap-5">
      {drive.goal > 0 && (
        <Way icon={<Rupee size={22} />} eyebrow={t("giveMoney")} title={<LiveStillNeeded {...live} goal={drive.goal} />}>
          <LiveMoney {...live} goal={drive.goal} />
          <ButtonLink href={`/donate?drive=${drive.slug}`} className="mt-auto">{nav("donate")}</ButtonLink>
        </Way>
      )}
      {drive.items.length > 0 && (
        <Way icon={<Box size={22} />} eyebrow={t("giveItems")} title={t("itemsNeeded")}>
          <LiveItems {...live} items={drive.items} />
          <span className="text-[13px] leading-normal text-soft">{drive.itemsRule}</span>
          <Button onClick={pledge.show} className="mt-auto">{t("pledge")}</Button>
        </Way>
      )}
      {drive.spots > 0 && (
        <Way icon={<UserCheck size={22} />} eyebrow={t("giveTime")} title={t("onTheDay")}>
          <LiveSpots {...live} spots={drive.spots} />
          <span className="text-[13px] leading-normal text-soft">{drive.when}</span>
          <Button onClick={join.show} className="mt-auto">{t("join")}</Button>
        </Way>
      )}
      {pledge.used && <PledgeDrawer key={`p${pledge.count}`} open={pledge.open} onClose={pledge.hide} drive={drive} />}
      {join.used && <VolunteerDrawer key={`v${join.count}`} open={join.open} onClose={join.hide} drive={drive} />}
    </div>
  );
}
