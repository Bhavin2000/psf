"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { gifts } from "@/config/site";
import { useSite } from "../site-provider";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { authClient } from "@/lib/client/auth";
import { track } from "@/lib/client/track";
import { rupees } from "@/lib/format";
import type { EventStats } from "@/lib/types";
import { donationSchema, fieldErrors } from "@/lib/validation";
import { useLogin } from "../auth/auth-provider";
import { LiveRaisedOf } from "../event/live";
import { Button } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { Field, FormError, RadioCards, TextArea } from "../ui/form";
import { Card, CheckLine } from "../ui/primitives";
import { confirmTestPayment, createOrder, payWithRazorpay, type Order } from "./checkout";

export type Fund = { slug: string; title: string; date: string; goal: number; initial: EventStats };
const GENERAL = "general";

/** Reads ?drive= and ?amount= so "Give this" buttons arrive with the choice made. */
export function DonateFormFromUrl({ funds }: { funds: Fund[] }) {
  const q = useSearchParams();
  const amount = Number(q.get("amount"));
  return <DonateForm funds={funds} drive={q.get("drive")} amount={Number.isInteger(amount) && amount > 0 ? amount : undefined} />;
}

const Step = ({ n, children }: { n: number; children: React.ReactNode }) => <><span aria-hidden="true" className="hidden lg:inline">{n}. </span>{children}</>;

export function DonateForm({ funds, drive, amount }: { funds: Fund[]; drive?: string | null; amount?: number }) {
  const t = useTranslations("donate");
  const g = useTranslations("gifts");
  const c = useTranslations("common");
  const test = useTranslations("testPay");
  const site = useSite();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const login = useLogin();
  const { data: session } = authClient.useSession();
  const me = session?.user;

  const [fund, setFund] = useState(drive === GENERAL || funds.some((f) => f.slug === drive) ? drive! : (funds[0]?.slug ?? GENERAL));
  const preset = amount === undefined || gifts.some((x) => x.amount === amount);
  const [choice, setChoice] = useState(preset ? String(amount ?? 1000) : "other");
  const [custom, setCustom] = useState(preset ? "" : String(amount));
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [display, setDisplay] = useState<"name" | "anonymous" | null>(null);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [testOrder, setTestOrder] = useState<Order | null>(null);

  // What was typed wins; otherwise use what the account already knows.
  const v = { name: typed.name ?? me?.name ?? "", email: typed.email ?? me?.email ?? "", phone: typed.phone ?? me?.phone ?? "", pan: typed.pan ?? "", address: typed.address ?? "", message: typed.message ?? "" };
  const field = (k: keyof typeof v) => ({ value: v[k], error: bad[k], onChange: (e: { target: { value: string } }) => { setTyped({ ...typed, [k]: e.target.value }); setBad({ ...bad, [k]: "" }); } });
  const shown = display ?? (me?.display === "anonymous" ? "anonymous" : "name");
  const rs = choice === "other" ? Number(custom) || 0 : Number(choice);
  const total = rs ? rupees(rs) : null;
  const options = [...funds.map((f) => ({ value: f.slug, title: f.title, sub: <>{f.date}{f.goal > 0 && <> · <LiveRaisedOf slug={f.slug} initial={f.initial} goal={f.goal} /></>}</> })), { value: GENERAL, title: c("generalFund"), sub: t("generalSub") }];

  const toThanks = (o: Order) => router.push(`/thank-you?d=${o.id}&token=${o.token}`);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const input = { ...v, eventSlug: fund === GENERAL ? null : fund, amount: rs, display: shown, lang: locale };
    const parsed = donationSchema.safeParse(input);
    setError(null);
    if (!parsed.success) {
      setBad(fieldErrors(parsed.error));
      setError("invalid");
      requestAnimationFrame(() => document.querySelector<HTMLElement>('#donate [aria-invalid="true"]')?.focus());
      return;
    }
    setBad({});
    setBusy(true);
    try {
      const r = await createOrder(input);
      if ("error" in r) { setError(r.error); setBad(r.fields ?? {}); }
      else if (r.order.mode === "test") setTestOrder(r.order);
      else if ((await payWithRazorpay(r.order, { ngo: site.name, ...v })) === "paid") return toThanks(r.order);
    } catch { setError("network"); }
    setBusy(false);
  };

  const payTest = async () => {
    try { await confirmTestPayment(testOrder!); toThanks(testOrder!); } catch { setTestOrder(null); setError("generic"); }
  };

  const pay = <Button type="submit" size="lg" disabled={busy || !total} className="w-full">{busy ? t("working") : total ? t("pay", { total }) : t("payEmpty")}</Button>;

  return (
    <form id="donate" noValidate onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_400px] lg:gap-10">
      <div className="flex min-w-0 flex-col gap-6 lg:gap-7">
        <RadioCards dot legend={<Step n={1}>{t("giveTo")}</Step>} className="lg:grid-cols-2 lg:gap-3" value={fund} onChange={setFund} options={options} />
        <div className="flex flex-col gap-3">
          <RadioCards legend={<Step n={2}>{t("amount")}</Step>} className="grid-cols-2 lg:grid-cols-4 lg:gap-3" value={choice} onChange={(x) => { track("amount_pick", x); setChoice(x); setBad({ ...bad, amount: "" }); }}
            options={[...gifts.map((x) => ({ value: String(x.amount), title: <span className="text-2xl font-extrabold text-brand">{rupees(x.amount)}</span>, sub: <span className="text-sm text-ink">{g(x.key)}</span> })), { value: "other", title: <span className="text-2xl font-extrabold text-brand">{g("other")}</span>, sub: <span className="text-sm text-ink">{g("otherSub")}</span> }]} />
          {choice === "other" && <Field className="max-w-80" label={t("yourAmount")} inputMode="numeric" placeholder={t("amountHint")} value={custom} error={bad.amount} onChange={(e) => { setCustom(e.target.value.replace(/\D/g, "").slice(0, 7)); setBad({ ...bad, amount: "" }); }} />}
          <span className="text-[13px] text-mute">{t("pooled")}</span>
        </div>
        <Card className="flex flex-col gap-4 p-4.5 lg:p-7">
          <h2 className="text-lg font-extrabold"><Step n={3}>{t("details")}</Step></h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <Field label={t("name")} autoComplete="name" placeholder={t(site.has80G ? "nameHint80" : "nameHint")} {...field("name")} />
            <Field label={t("email")} note={t("emailNote")} type="email" autoComplete="email" placeholder="you@example.com" {...field("email")} />
            <Field label={t("phone")} note={c("optional")} type="tel" autoComplete="tel-national" placeholder="98XXX XXXXX" {...field("phone")} />
            {site.has80G && <Field label={t("pan")} note={t("panNote")} autoCapitalize="characters" autoComplete="off" maxLength={10} placeholder="ABCDE1234F" {...field("pan")} />}
            {site.has80G && v.pan && <Field className="lg:col-span-2" label={t("address")} note={t("addressNote")} autoComplete="street-address" {...field("address")} />}
          </div>
        </Card>
        <Card className="flex flex-col gap-3.5 p-4.5 lg:p-7">
          <h2 className="text-lg font-extrabold"><Step n={4}>{t("list")}</Step></h2>
          <RadioCards dot legend={t("list")} hideLegend className="lg:grid-cols-2 lg:gap-3" value={shown} onChange={setDisplay} options={[{ value: "name", title: t("showName"), sub: t("showNameSub") }, { value: "anonymous", title: t("anon"), sub: t("anonSub") }]} />
          <TextArea label={t("message")} note={c("optional")} placeholder={t("messageHint")} maxLength={500} {...field("message")} />
        </Card>
      </div>

      {/* Stays at the bottom of the screen on phones, beside the form on desktop. */}
      <Card className="flex flex-col gap-3 p-4.5 max-lg:sticky max-lg:bottom-0 max-lg:-mx-4 max-lg:rounded-b-none max-lg:shadow-[0_-8px_24px_rgb(20_24_21/0.08)] lg:sticky lg:top-6 lg:gap-3.5 lg:p-7">
        <b className="hidden text-xl font-extrabold lg:block">{t("summary")}</b>
        <div className="flex items-baseline justify-between gap-3 lg:border-b lg:border-hair lg:py-2.5 lg:text-[15px]">
          <span className="text-mute max-lg:hidden">{t("drive")}</span><span className="text-sm max-lg:text-mute lg:text-[15px] lg:font-bold">{options.find((o) => o.value === fund)!.title}</span><b className="lg:hidden">{total ?? "₹—"}</b>
        </div>
        <div className="hidden items-baseline justify-between lg:flex"><span className="text-[15px] text-mute">{t("total")}</span><b className="text-3xl font-extrabold">{total ?? "₹—"}</b></div>
        <FormError error={error} />
        {pay}
        <span className="text-center text-xs text-mute lg:text-[13px]">{t("secured")}</span>
        <div className="hidden flex-col gap-2.5 border-t border-hair pt-3 text-sm text-body lg:flex"><CheckLine>{t(site.has80G ? "point1" : "point1b")}</CheckLine><CheckLine>{t("point2")}</CheckLine><CheckLine>{t("point3")}</CheckLine></div>
        {!me && <button type="button" onClick={() => login(() => {})} className="min-h-9 text-sm font-bold text-brand">{t("loginLink")}</button>}
      </Card>

      <Drawer open={!!testOrder} onClose={() => setTestOrder(null)} title={test("title")} subtitle={test("body")}>
        <Button size="lg" onClick={payTest}>{test("success", { total: total ?? "" })}</Button>
        <Button variant="secondary" onClick={() => { setTestOrder(null); setError("paymentFailed"); }}>{test("fail")}</Button>
      </Drawer>
    </form>
  );
}
