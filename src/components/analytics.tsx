"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { onConsent, readConsent, saveConsent, track } from "@/lib/client/track";
import { Button } from "./ui/button";

export const useConsent = () => useSyncExternalStore(onConsent, readConsent, () => "no" as const);

/** Counts page views and asks once whether we may remember this visitor between pages. */
export function Analytics() {
  const path = usePathname();
  const consent = useConsent();
  const t = useTranslations("consent");
  useEffect(() => { track("page_view"); }, [path]);
  // Not over the Pay button, nor over the field team's tools.
  if (consent || /\/(donate|field)$/.test(path)) return null;
  return (
    <section aria-label={t("title")} className="fixed inset-x-3 bottom-3 z-20 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_32px_rgb(20_24_21/0.18)] lg:inset-x-auto lg:right-6 lg:bottom-6 lg:w-105 lg:p-5">
      <p className="text-sm leading-normal text-soft"><b className="text-ink">{t("title")}</b> {t("body")} <Link href="/privacy" className="font-semibold text-brand underline">{t("more")}</Link></p>
      <div className="grid grid-cols-2 gap-2"><Button size="sm" variant="secondary" onClick={() => saveConsent(false)}>{t("no")}</Button><Button size="sm" variant="secondary" onClick={() => saveConsent(true)}>{t("yes")}</Button></div>
    </section>
  );
}

/** Counts a story as read once three quarters of it has been on screen. */
export function ReadMarker() {
  return (
    <span aria-hidden="true" ref={(el) => {
      if (!el) return;
      const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { track("blog_read"); o.disconnect(); } });
      o.observe(el);
      return () => o.disconnect();
    }} />
  );
}
