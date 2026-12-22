"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/client/auth";
import { LoginButton } from "../auth/login-button";
import { Button } from "../ui/button";
import { Field, FormError, FormNote } from "../ui/form";

export function ResetForm() {
  const t = useTranslations("auth");
  const q = useSearchParams();
  const token = q.get("token");
  const [bad, setBad] = useState<string>();
  const [error, setError] = useState<string | null>(!token || q.get("error") ? "resetExpired" : null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newPassword = String(new FormData(e.currentTarget).get("password"));
    if (newPassword.length < 8) return setBad("password");
    setBad(undefined);
    setBusy(true);
    try {
      const r = await authClient.resetPassword({ newPassword, token: token! });
      if (r.error) setError("resetExpired"); else setDone(true);
    } catch { setError("network"); }
    setBusy(false);
  };

  if (done) return <><FormNote>{t("newDone")}</FormNote><LoginButton size="lg">{t("title")}</LoginButton></>;
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
      <Field name="password" type="password" label={t("password")} placeholder={t("passwordHint")} autoComplete="new-password" error={bad} disabled={!token} />
      <FormError error={error} />
      <Button type="submit" size="lg" disabled={busy || !token}>{t("setPassword")}</Button>
    </form>
  );
}
