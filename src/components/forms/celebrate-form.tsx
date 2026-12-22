"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { requestCelebration } from "@/lib/actions/community";
import { authClient } from "@/lib/client/auth";
import { rupees } from "@/lib/format";
import { celebrateSchema, fieldErrors, type CelebrateInput } from "@/lib/validation";
import { useLogin } from "../auth/auth-provider";
import { Button } from "../ui/button";
import { Chips, Field, FormError, FormNote, TextArea } from "../ui/form";

const occasions = ["bday", "anni", "mem", "other"] as const;
const causes = ["food", "school", "warm", "vote"] as const;

export function CelebrateForm() {
  const t = useTranslations("celebrate");
  const c = useTranslations("common");
  const d = useTranslations("donate");
  const locale = useLocale() as Locale;
  const login = useLogin();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [v, setV] = useState({ occasion: "bday" as (typeof occasions)[number], cause: "vote" as (typeof causes)[number], forWhom: "", date: "", area: "", message: "", start: "none", other: "" });
  const [bad, setBad] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, start] = useTransition();
  const amount = v.start === "none" ? null : v.start === "other" ? Number(v.other) || 0 : Number(v.start);
  const text = (k: "forWhom" | "date" | "area" | "message") => ({ value: v[k], error: bad[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }) });

  const send = (input: CelebrateInput) => start(async () => {
    try {
      const r = await requestCelebration(input);
      if (!r.ok && r.error === "login") return login(() => send(input));
      if (!r.ok) { setError(r.error); setBad(r.fields ?? {}); return; }
      if (input.startAmount) router.push(`/donate?drive=general&amount=${input.startAmount}`);
      else setSent(true);
    } catch { setError("network"); }
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const input: CelebrateInput = { occasion: v.occasion, cause: v.cause, forWhom: v.forWhom, date: v.date, area: v.area, message: v.message, startAmount: amount, lang: locale };
    const p = celebrateSchema.safeParse(input);
    if (!p.success) { setBad(fieldErrors(p.error)); setError("invalid"); return; }
    setBad({});
    // Asks for a login if needed; the form keeps its values while the pop-up is open.
    send(input);
  };

  if (sent) return <FormNote>{t("sent")}</FormNote>;
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Chips legend={t("occasion")} value={v.occasion} onChange={(occasion) => setV({ ...v, occasion })} options={occasions.map((o) => ({ value: o, label: t(o) }))} />
      <div className="grid gap-4 lg:grid-cols-2"><Field label={t("whose")} placeholder={t("whoseHint")} {...text("forWhom")} /><Field label={t("date")} type="date" {...text("date")} /></div>
      <div className="flex flex-col gap-2"><Chips legend={t("cause")} value={v.cause} onChange={(cause) => setV({ ...v, cause })} options={causes.map((o) => ({ value: o, label: t(o) }))} /><span className="text-[13px] text-mute">{t("voteNote")}</span></div>
      <Field label={t("area")} note={c("optional")} placeholder={t("areaHint")} {...text("area")} />
      <TextArea label={t("message")} note={c("optional")} placeholder={t("messageHint")} maxLength={1000} {...text("message")} />
      <div className="flex flex-col gap-3">
        <Chips legend={<>{t("start")} <span className="font-medium text-mute">{c("optional")}</span></>} value={v.start} onChange={(s) => setV({ ...v, start: s })}
          options={[{ value: "none", label: t("notNow") }, { value: "500", label: rupees(500) }, { value: "1000", label: rupees(1000) }, { value: "other", label: t("other") }]} />
        {v.start === "other" && <Field className="max-w-80" label={d("yourAmount")} inputMode="numeric" placeholder={d("amountHint")} value={v.other} error={bad.startAmount} onChange={(e) => setV({ ...v, other: e.target.value.replace(/\D/g, "").slice(0, 7) })} />}
      </div>
      <FormError error={error} />
      <Button type="submit" size="lg" disabled={busy} className="lg:self-start">{amount ? t("sendPay", { amount: rupees(amount) }) : t("send")}</Button>
      {!session && <span className="text-[13px] text-mute">{t("loginNote")}</span>}
    </form>
  );
}
