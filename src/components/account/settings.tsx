"use client";

import { useOptimistic, useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { forgetMyVisits, saveProfile, savePassword, setDisplay } from "@/lib/actions/account";
import { saveConsent } from "@/lib/client/track";
import { useConsent } from "../analytics";
import { authClient } from "@/lib/client/auth";
import type { ActionResult } from "@/lib/types";
import { Button } from "../ui/button";
import { Drawer, useDrawer } from "../ui/drawer";
import { Field, FormError, FormNote, Switch } from "../ui/form";
import { ChevronRight } from "../ui/icons";
import { Card } from "../ui/primitives";

type Me = { name: string; city: string; phone: string; display: string; publicAs: string };

export function AccountSettings({ me }: { me: Me }) {
  const t = useTranslations("account");
  const c = useTranslations("common");
  const router = useRouter();
  const drawer = useDrawer();
  const [shown, setShown] = useOptimistic(me.display !== "anonymous");
  const [, start] = useTransition();
  const consent = useConsent();
  const consentText = useTranslations("consent");
  const [forgotten, setForgotten] = useState(false);
  return (
    <Card className="px-4.5 lg:px-5">
      <div className="flex items-center gap-3 border-b border-hair py-4">
        <span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{t("showName")}</b><span className="text-xs text-mute">{t("shownAs", { name: shown ? me.publicAs : c("anonymous") })}</span></span>
        <Switch checked={shown} label={t("showName")} onChange={(v) => start(async () => { setShown(v); await setDisplay(v ? "name" : "anonymous"); })} />
      </div>
      <div className="flex items-center gap-3 border-b border-hair py-4">
        <span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{consentText("account")}</b><button type="button" disabled={forgotten} onClick={() => start(async () => { await forgetMyVisits(); setForgotten(true); })} className="min-h-8 text-left text-xs font-semibold text-brand disabled:text-mute">{consentText(forgotten ? "deleted" : "delete")}</button></span>
        <Switch checked={consent === "yes"} label={consentText("account")} onChange={saveConsent} />
      </div>
      <button type="button" onClick={drawer.show} className="flex min-h-13 w-full items-center justify-between border-b border-hair text-left text-[15px] font-semibold">{t("edit")}<ChevronRight size={18} className="text-mute" /></button>
      <button type="button" onClick={async () => { await authClient.signOut(); router.push("/"); router.refresh(); }} className="min-h-13 w-full text-left text-[15px] font-bold text-danger">{t("logout")}</button>
      {drawer.used && <EditDrawer key={drawer.count} open={drawer.open} onClose={drawer.hide} me={me} />}
    </Card>
  );
}

/**
 * Changing a password signs out every other device and renews this session. That goes through
 * the browser so the new session cookie arrives; a first password is set on the server.
 */
async function changePassword(current: string, next: string): Promise<ActionResult> {
  if (!current) return savePassword({ next });
  if (next.length < 8) return { ok: false, error: "invalid", fields: { next: "password" } };
  const { error } = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
  if (!error) return { ok: true };
  return error.status === 429 ? { ok: false, error: "tooMany" } : { ok: false, error: "invalid", fields: { current: "wrongPassword" } };
}

function EditDrawer({ open, onClose, me }: { open: boolean; onClose: () => void; me: Me }) {
  const t = useTranslations("account");
  const d = useTranslations("donate");
  const c = useTranslations("common");
  const a = useTranslations("auth");
  type State = { error?: string; fields?: Record<string, string>; ok?: boolean };
  const [profile, setProfile] = useState<State>({});
  const [password, setPassword] = useState<State>({});
  const [busy, start] = useTransition();

  const run = (set: (s: State) => void, work: (f: (k: string) => string) => Promise<{ ok: boolean } & State>) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    start(async () => {
      try { set(await work((k) => String(data.get(k) ?? ""))); } catch { set({ error: "network" }); }
    });
  };

  return (
    <Drawer open={open} onClose={onClose} title={t("editTitle")}>
      <form noValidate className="flex flex-col gap-3" onSubmit={run(setProfile, async (f) => {
        const r = await saveProfile({ name: f("name"), city: f("city"), phone: f("phone") });
        if (r.ok) await authClient.getSession({ query: { disableCookieCache: true } });
        return r;
      })}>
        <Field name="name" label={d("name")} defaultValue={me.name} autoComplete="name" error={profile.fields?.name} />
        <Field name="city" label={t("city")} note={c("optional")} defaultValue={me.city} autoComplete="address-level2" error={profile.fields?.city} />
        <Field name="phone" type="tel" label={d("phone")} note={c("optional")} defaultValue={me.phone} autoComplete="tel-national" error={profile.fields?.phone} />
        <FormError error={profile.error} />
        {profile.ok && <FormNote>{t("saved")}</FormNote>}
        <Button type="submit" disabled={busy}>{t("save")}</Button>
      </form>
      <h3 className="mt-4 border-t border-hair pt-5 text-lg font-extrabold">{t("passwordTitle")}</h3>
      <form noValidate className="flex flex-col gap-3" onSubmit={run(setPassword, (f) => changePassword(f("current"), f("next")))}>
        <Field name="current" type="password" label={t("current")} note={t("currentNote")} autoComplete="current-password" error={password.fields?.current} />
        <Field name="next" type="password" label={t("next")} placeholder={a("passwordHint")} autoComplete="new-password" error={password.fields?.next} />
        <FormError error={password.error} />
        {password.ok && <FormNote>{t("saved")}</FormNote>}
        <Button type="submit" variant="secondary" disabled={busy}>{t("savePassword")}</Button>
      </form>
    </Drawer>
  );
}
