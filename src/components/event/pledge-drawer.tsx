"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pledgeItems } from "@/lib/actions/community";
import { authClient } from "@/lib/client/auth";
import { refreshEvent, useEventStats } from "@/lib/client/use-event-stats";
import type { Locale } from "@/i18n/routing";
import { Button, ButtonLink } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { Checkbox, Field, FormError, RadioCards } from "../ui/form";
import { Minus, Plus } from "../ui/icons";
import { SuccessMark } from "../ui/primitives";
import type { DriveView } from "./ways-to-help";

export default function PledgeDrawer({ open, onClose, drive }: { open: boolean; onClose: () => void; drive: DriveView }) {
  const t = useTranslations("pledge");
  const d = useTranslations("donate");
  const locale = useLocale() as Locale;
  const stats = useEventStats(drive.slug, drive.initial);
  const { data: session } = authClient.useSession();
  const me = session?.user;
  const [qty, setQty] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<"dropoff" | "pickup">("dropoff");
  const [show, setShow] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const count = Object.values(qty).reduce((a, b) => a + b, 0);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const items = drive.items.filter((i) => qty[i.key] > 0).map((i) => ({ key: i.key, qty: qty[i.key] }));
    setError(null);
    start(async () => {
      try {
        const r = await pledgeItems({
          eventSlug: drive.slug, items, mode, pickupAddress: text("address"), lang: locale, display: show ? "name" : "anonymous",
          name: me?.name || text("name"), email: me?.email ?? text("email"), phone: me?.phone || text("phone"),
        });
        if (r.ok) { setDone(items.map((i) => `${i.qty} ${drive.items.find((x) => x.key === i.key)!.name}`).join(", ")); refreshEvent(drive.slug); }
        else { setError(r.error); setBad(r.fields ?? {}); refreshEvent(drive.slug); }
      } catch { setError("network"); }
    });
  };

  if (done)
    return (
      <Drawer open={open} onClose={onClose} title={t("doneTitle")}>
        <div role="status" className="flex flex-col items-center gap-3 py-3 text-center">
          <SuccessMark className="size-16" />
          <p className="text-[15px] leading-normal text-soft">{t("doneBody", { items: done })}</p>
          {me && <ButtonLink href="/account" className="w-full">{t("seeMine")}</ButtonLink>}
          <Button variant="secondary" className="w-full" onClick={onClose}>{t("backToDrive")}</Button>
        </div>
      </Drawer>
    );

  return (
    <Drawer open={open} onClose={onClose} title={t("title")} subtitle={t("sub", { title: drive.title, date: drive.dateText })}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
        <div>
          {drive.items.map((i) => {
            const left = Math.max(0, i.needed - (stats.items[i.key] ?? 0));
            const n = qty[i.key] ?? 0;
            const set = (v: number) => setQty({ ...qty, [i.key]: Math.max(0, Math.min(left, v || 0)) });
            return (
              <div key={i.key} className="flex items-center gap-3 border-b border-hair py-2.5">
                <span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{i.name}</b><span className="text-xs text-mute">{left ? t("needed", { n: left }) : t("enough")}</span></span>
                <button type="button" aria-label={t("fewer", { item: i.name })} disabled={!n} onClick={() => set(n - 1)} className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-field disabled:opacity-40"><Minus size={18} /></button>
                <input inputMode="numeric" aria-label={i.name} value={n} onChange={(e) => set(parseInt(e.target.value.replace(/\D/g, ""), 10))} onFocus={(e) => e.target.select()} className="w-11 rounded-lg text-center text-[17px] font-bold" />
                <button type="button" aria-label={t("more", { item: i.name })} disabled={n >= left} onClick={() => set(n + 1)} className="flex size-11 items-center justify-center rounded-full bg-brand text-white disabled:opacity-40"><Plus size={18} /></button>
              </div>
            );
          })}
        </div>
        <RadioCards legend={t("how")} value={mode} onChange={setMode} options={[{ value: "dropoff", title: t("drop"), sub: t("dropSub", { date: drive.dropOffBy }) }, { value: "pickup", title: t("pickup"), sub: drive.pickupArea }]} />
        {mode === "pickup" && <Field name="address" label={t("address")} placeholder={t("addressHint")} autoComplete="street-address" error={bad.pickupAddress} />}
        {!me?.name && <Field name="name" label={d("name")} placeholder={d("nameHint")} autoComplete="name" error={bad.name} />}
        {!me && <Field name="email" type="email" label={d("email")} placeholder="you@example.com" autoComplete="email" error={bad.email} />}
        {!me?.phone && <Field name="phone" type="tel" inputMode="tel" label={d("phone")} placeholder="98XXX XXXXX" autoComplete="tel-national" error={bad.phone} />}
        <Checkbox checked={show} onChange={(e) => setShow(e.target.checked)}>{t("show")}</Checkbox>
        <FormError error={error} />
        <Button type="submit" size="lg" disabled={!count || busy}>{t("cta", { n: count })}</Button>
        <span className="text-center text-xs text-mute">{t("contact")}</span>
      </form>
    </Drawer>
  );
}
