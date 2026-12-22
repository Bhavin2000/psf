"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { RoleKey } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { joinAsVolunteer } from "@/lib/actions/community";
import { authClient } from "@/lib/client/auth";
import { refreshEvent, useEventStats } from "@/lib/client/use-event-stats";
import { clock } from "@/lib/format";
import { useLogin } from "../auth/auth-provider";
import { Button } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { Checkbox, Chips, FormError, RadioCards } from "../ui/form";
import { SuccessMark } from "../ui/primitives";
import type { DriveView } from "./ways-to-help";

function saveToCalendar(d: DriveView, end: string) {
  // 08:00 in India is 02:30 UTC
  const utc = (time: string) => new Date(`${d.date}T${time}:00+05:30`).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const esc = (s: string) => s.replace(/[\\,;]/g, "\\$&");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NGO//Drives//EN", "BEGIN:VEVENT", `UID:${d.slug}@drives`, `DTSTAMP:${utc(d.start)}`, `DTSTART:${utc(d.start)}`, `DTEND:${utc(end)}`, `SUMMARY:${esc(d.title)}`, `LOCATION:${esc(d.venue)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: `${d.slug}.ics` });
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function VolunteerDrawer({ open, onClose, drive }: { open: boolean; onClose: () => void; drive: DriveView }) {
  const t = useTranslations("join");
  const r = useTranslations("roles");
  const p = useTranslations("pledge");
  const locale = useLocale() as Locale;
  const login = useLogin();
  const { data } = authClient.useSession();
  const left = Math.max(0, drive.spots - useEventStats(drive.slug, drive.initial).volunteers);
  const [roles, setRoles] = useState<RoleKey[]>(drive.roles.slice(0, 1));
  const [shift, setShift] = useState<"full" | "half">("full");
  const [show, setShow] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [busy, start] = useTransition();
  const end = shift === "half" ? drive.halfEnd : drive.end;

  const join = () => {
    setError(null);
    start(async () => {
      try {
        const res = await joinAsVolunteer({ eventSlug: drive.slug, roles, shift, display: show ? "name" : "anonymous", lang: locale });
        if (res.ok) { setDone(true); refreshEvent(drive.slug); }
        // The server decides who is signed in, so this also covers a session that ended meanwhile.
        else if (res.error === "login") login(join);
        else { setError(res.error); setBad(res.fields ?? {}); }
      } catch { setError("network"); }
    });
  };

  if (done)
    return (
      <Drawer open={open} onClose={onClose} title={t("doneTitle", { name: (data?.user.name ?? "").split(" ")[0] })}>
        <div role="status" className="flex flex-col items-center gap-3 py-3 text-center">
          <SuccessMark className="size-16" />
          <p className="text-[15px] leading-normal text-soft">{t("doneBody", { date: drive.dateText, roles: roles.map((x) => r(x)).join(", ") })}</p>
          <Button variant="secondary" className="w-full" onClick={() => saveToCalendar(drive, end)}>{t("calendar")}</Button>
          <Button className="w-full" onClick={onClose}>{p("backToDrive")}</Button>
        </div>
      </Drawer>
    );

  return (
    <Drawer open={open} onClose={onClose} title={t("title")} subtitle={drive.title}>
      <div className="rounded-xl bg-canvas px-3.5 py-3 text-sm leading-normal">{drive.when}<br /><b>{t("spots", { n: left, total: drive.spots })}</b></div>
      <Chips legend={t("what")} value={roles} onChange={(x) => setRoles(roles.includes(x) ? roles.filter((y) => y !== x) : [...roles, x])} options={drive.roles.map((x) => ({ value: x, label: r(x) }))} error={bad.roles} />
      <RadioCards legend={t("time")} value={shift} onChange={setShift}
        options={[{ value: "full", title: t("full"), sub: `${clock(drive.start)} – ${clock(drive.end)}` }, { value: "half", title: t("half"), sub: `${clock(drive.start)} – ${clock(drive.halfEnd)}` }]} />
      <Checkbox checked={show} onChange={(e) => setShow(e.target.checked)}>{t("show")}</Checkbox>
      <FormError error={error} />
      <Button size="lg" disabled={busy || !left} onClick={join}>{t(data ? "cta" : "loginCta")}</Button>
      {data && <span className="text-center text-xs text-mute">{t("as", { name: data.user.name, email: data.user.email })}</span>}
    </Drawer>
  );
}
