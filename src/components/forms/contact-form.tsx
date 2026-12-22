"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { sendVolunteerInterest } from "@/lib/actions/community";
import type { ActionResult } from "@/lib/types";
import type { ContactInput } from "@/lib/validation";
import { Button } from "../ui/button";
import { Checkbox, Field, FormError, FormNote, useErrorText } from "../ui/form";

type State = { result?: ActionResult; values?: ContactInput };
const interests = ["days", "photo", "social", "teach"] as const;

export function ContactForm() {
  const t = useTranslations("contact");
  const say = useErrorText();
  const [state, action, busy] = useActionState(async (_: State, f: FormData): Promise<State> => {
    const values: ContactInput = { name: String(f.get("name")), phone: String(f.get("phone")), area: String(f.get("area")), interests: f.getAll("interests") as ContactInput["interests"] };
    try { return { values, result: await sendVolunteerInterest(values) }; } catch { return { values, result: { ok: false, error: "network" } }; }
  }, {});
  const r = state.result;
  if (r?.ok) return <FormNote>{t("sent")}</FormNote>;
  const bad = (r && !r.ok && r.fields) || {};
  // React clears the form after an action, so what was typed goes back in through defaultValue.
  return (
    <form noValidate action={action} className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field name="name" label={t("name")} placeholder={t("nameHint")} autoComplete="name" defaultValue={state.values?.name} error={bad.name} />
        <Field name="phone" type="tel" label={t("phone")} placeholder="98XXX XXXXX" autoComplete="tel-national" defaultValue={state.values?.phone} error={bad.phone} />
      </div>
      <Field name="area" label={t("area")} placeholder={t("areaHint")} defaultValue={state.values?.area as string | undefined} error={bad.area} />
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-bold text-body">{t("help")}</legend>
        <div className="grid lg:grid-cols-2">{interests.map((i) => <Checkbox key={i} name="interests" value={i} defaultChecked={state.values?.interests.includes(i)}>{t(i)}</Checkbox>)}</div>
        {bad.interests && <p className="text-[13px] font-semibold text-danger">{say(bad.interests)}</p>}
      </fieldset>
      <FormError error={r && !r.ok ? r.error : null} />
      <Button type="submit" size="lg" disabled={busy} className="lg:self-start">{t("send")}</Button>
    </form>
  );
}
