"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { saveProfile, savePassword, welcomeInfo } from "@/lib/actions/account";
import { authClient } from "@/lib/client/auth";
import { publicName } from "@/lib/format";
import { Button, ButtonLink } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { Field, FormError, FormNote, RadioCards, Tabs } from "../ui/form";
import { Check, ChevronLeft } from "../ui/icons";
import { OtpInput } from "./otp-input";

type Step = "signin" | "otp" | "signup" | "welcome" | "forgot";
type Info = NonNullable<Awaited<ReturnType<typeof welcomeInfo>>>;
const strong = { b: (c: React.ReactNode) => <b className="font-bold text-ink">{c}</b> };
const EMAIL = /^\S+@\S+\.\S+$/;

export default function LoginDrawer({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const t = useTranslations("auth");
  const c = useTranslations("common");
  const locale = useLocale();
  const [step, setStep] = useState<Step>("signin");
  const [method, setMethod] = useState<"pw" | "code">("pw");
  /** What the code on its way is for */
  const [purpose, setPurpose] = useState<"sign-in" | "email-verification">("sign-in");
  const [v, setV] = useState({ email: "", password: "", name: "", city: "", display: "name" as "name" | "anonymous" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [info, setInfo] = useState<Info | null>(null);

  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const go = (s: Step) => { setStep(s); setError(null); setBad({}); setCode(""); };

  /** Shared by every form: checks fields, blocks double taps, turns network failures into a message. */
  const submit = (check: () => Record<string, string>, work: () => Promise<string | void>) => async (e?: FormEvent) => {
    e?.preventDefault();
    const found = check();
    setBad(found);
    setError(null);
    if (Object.keys(found).length || busy) return;
    setBusy(true);
    try { setError((await work()) ?? null); } catch { setError("network"); }
    setBusy(false);
  };
  const needEmail = () => (EMAIL.test(v.email.trim()) ? {} : { email: "email" }) as Record<string, string>;
  const fail = (e: { status: number; code?: string }, fallback: string) => (e.status === 429 ? "tooMany" : fallback);

  const showCode = (p: typeof purpose) => { setPurpose(p); go("otp"); setWait(30); };

  /** After any successful sign-in: ask for missing details once, otherwise finish. */
  const signedIn = async () => {
    const i = await welcomeInfo();
    if (i && (!i.name || !i.city)) { setInfo(i); setV((p) => ({ ...p, name: i.name, city: i.city, password: "" })); go("welcome"); }
    else onDone();
  };

  const signIn = submit(() => ({ ...needEmail(), ...(v.password ? {} : { password: "password" }) }), async () => {
    const { error: e } = await authClient.signIn.email({ email: v.email.trim(), password: v.password });
    if (e?.code === "EMAIL_NOT_VERIFIED") return showCode("email-verification");
    if (e) return fail(e, "loginFailed");
    await signedIn();
  });

  const sendCode = submit(needEmail, async () => {
    const { error: e } = await authClient.emailOtp.sendVerificationOtp({ email: v.email.trim(), type: "sign-in" });
    if (e) return fail(e, "generic");
    showCode("sign-in");
  });

  const signUp = submit(
    () => ({ ...needEmail(), ...(v.name.trim().length < 2 ? { name: "name" } : {}), ...(v.password.length < 8 ? { password: "password" } : {}) }),
    async () => {
      const { error: e } = await authClient.signUp.email({ email: v.email.trim(), password: v.password, name: v.name.trim(), display: v.display });
      if (e) return fail(e, "generic");
      showCode("email-verification");
    },
  );

  const verify = submit((): Record<string, string> => (code.length === 6 ? {} : { code: "code" }), async () => {
    const body = { email: v.email.trim(), otp: code };
    const { error: e } = purpose === "sign-in" ? await authClient.signIn.emailOtp({ ...body, name: "" }) : await authClient.emailOtp.verifyEmail(body);
    if (e) { setCode(""); return fail(e, "code"); }
    await signedIn();
  });

  const resend = submit(() => ({}), async () => {
    const { error: e } = await authClient.emailOtp.sendVerificationOtp({ email: v.email.trim(), type: purpose });
    if (e) return fail(e, "generic");
    setCode("");
    setWait(30);
  });

  const finish = submit(
    () => ({ ...(v.name.trim().length < 2 ? { name: "name" } : {}), ...(v.password && v.password.length < 8 ? { password: "password" } : {}) }),
    async () => {
      const saved = await saveProfile({ name: v.name, city: v.city, phone: "" });
      if (!saved.ok) return setBad(saved.fields ?? {}), saved.error;
      if (v.password) { const p = await savePassword({ next: v.password }); if (!p.ok) return p.error; }
      await authClient.getSession({ query: { disableCookieCache: true } });
      onDone();
    },
  );

  const reset = submit(needEmail, async () => {
    const { error: e } = await authClient.requestPasswordReset({ email: v.email.trim(), redirectTo: `/${locale}/reset-password` });
    if (e) return fail(e, "generic");
    setSent(true);
  });

  const email = <Field label={t("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={v.email} onChange={set("email")} error={bad.email} />;
  const cta = (label: string) => <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? t("working") : label}</Button>;
  const back = <button type="button" onClick={() => go("signin")} className="-mt-1 flex min-h-11 w-fit items-center gap-1.5 text-sm font-bold text-brand"><ChevronLeft size={16} />{c("back")}</button>;
  const head = {
    signin: { title: t("title"), subtitle: t("sub") },
    otp: { title: t("checkEmail"), subtitle: t.rich("sentTo", { ...strong, email: v.email }), back },
    signup: { title: t("signupTitle"), subtitle: t("signupSub"), back },
    welcome: { title: t("almost"), subtitle: t("almostSub") },
    forgot: { title: t("resetTitle"), subtitle: t("resetSub"), back },
  }[step];

  return (
    <Drawer open={open} onClose={onClose} {...head}>
      {step === "signin" && (
        <div className="flex flex-col gap-3.5">
          <Tabs label={t("method")} value={method} onChange={(m) => { setMethod(m); setError(null); setBad({}); }} tabs={[{ value: "pw", label: t("password") }, { value: "code", label: t("emailCode") }]} />
          <form noValidate onSubmit={method === "pw" ? signIn : sendCode} className="flex flex-col gap-3">
            {email}
            {method === "pw" ? (
              <>
                <Field label={t("password")} type="password" autoComplete="current-password" value={v.password} onChange={set("password")} error={bad.password && "password"} />
                <button type="button" onClick={() => { go("forgot"); setSent(false); }} className="min-h-9 self-end text-[13px] font-bold text-brand">{t("forgot")}</button>
              </>
            ) : <span className="text-[13px] leading-normal text-mute">{t("codeNote")}</span>}
            <FormError error={error} />
            {cta(method === "pw" ? t("title") : t("sendCode"))}
          </form>
          <div className="flex items-center justify-center gap-1.5 text-sm text-soft">{t("newHere")}<button type="button" onClick={() => go("signup")} className="min-h-10 font-extrabold text-brand">{t("create")}</button></div>
          <ButtonLink href="/donate" variant="secondary" onClick={onClose}>{t("guest")}</ButtonLink>
        </div>
      )}

      {step === "otp" && (
        <form noValidate onSubmit={verify} className="flex flex-col gap-4">
          <OtpInput value={code} onChange={(x) => { setCode(x); setBad({}); setError(null); }} invalid={!!bad.code || error === "code"} />
          {wait > 0
            ? <span className="text-sm text-mute">{t.rich("resendIn", { ...strong, time: `0:${String(wait).padStart(2, "0")}` })}</span>
            : <button type="button" onClick={() => resend()} className="min-h-10 self-start text-sm font-bold text-brand">{t("resend")}</button>}
          <FormError error={error ?? bad.code} />
          {cta(t("verify"))}
          {process.env.NODE_ENV === "development" && <span className="text-xs leading-normal text-mute">{t("localHint")}</span>}
        </form>
      )}

      {step === "signup" && (
        <form noValidate onSubmit={signUp} className="flex flex-col gap-3">
          <Field label={t("name")} autoComplete="name" placeholder="Rahul Sharma" value={v.name} onChange={set("name")} error={bad.name} />
          {email}
          <Field label={t("password")} type="password" autoComplete="new-password" placeholder={t("passwordHint")} value={v.password} onChange={set("password")} error={bad.password} />
          <RadioCards legend={t("showName")} hideLegend value={v.display} onChange={(display) => setV({ ...v, display })}
            options={[{ value: "name", title: t("showName"), sub: t("showNameSub", { name: publicName(v.name.trim() || "Rahul Sharma") }) }, { value: "anonymous", title: t("anon"), sub: t("anonSub") }]} />
          <FormError error={error} />
          {cta(t("createCta"))}
          <span className="text-center text-xs leading-normal text-mute">{t.rich("terms", { link: (x) => <Link href="/privacy" onClick={onClose} className="font-semibold text-brand underline">{x}</Link> })}</span>
        </form>
      )}

      {step === "welcome" && info && (
        <form noValidate onSubmit={finish} className="flex flex-col gap-3">
          {info.donations > 0 && <FormNote><span className="flex gap-2 text-sm"><Check size={18} /><span>{t.rich("found", { b: (x) => <b>{x}</b>, n: info.donations })}</span></span></FormNote>}
          <Field label={t("name")} autoComplete="name" placeholder="Rahul Sharma" value={v.name} onChange={set("name")} error={bad.name} />
          <Field label={t("city")} note={c("optional")} autoComplete="address-level2" placeholder="Virar" value={v.city} onChange={set("city")} error={bad.city} />
          {!info.hasPassword && <Field label={t("setPassword")} note={t("setPasswordNote")} type="password" autoComplete="new-password" placeholder={t("passwordHint")} value={v.password} onChange={set("password")} error={bad.password} />}
          <FormError error={error} />
          {cta(t("finish"))}
        </form>
      )}

      {step === "forgot" && (
        <form noValidate onSubmit={reset} className="flex flex-col gap-3.5">
          {email}
          <FormError error={error} />
          {cta(t("resetCta"))}
          {sent && <FormNote>{t("resetSent")}</FormNote>}
        </form>
      )}
    </Drawer>
  );
}
