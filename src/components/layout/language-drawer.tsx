"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { track } from "@/lib/client/track";
import { Button } from "../ui/button";
import { Drawer } from "../ui/drawer";
import { RadioCards } from "../ui/form";
import { languages } from "./languages";

export default function LanguageDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("language");
  const now = useLocale() as Locale;
  const [picked, setPicked] = useState<Locale>(now);
  const [busy, start] = useTransition();
  const router = useRouter();
  const path = usePathname();
  // Same page, same query, other language.
  const go = () => {
    onClose();
    if (picked === now) return;
    track("lang_change", picked);
    start(() => router.replace(`${path}${window.location.search}`, { locale: picked }));
  };
  return (
    <Drawer open={open} onClose={onClose} title={t("title")} subtitle="भाषा चुनें · भाषा निवडा">
      <RadioCards dot legend={t("title")} hideLegend className="grid-cols-1" value={picked} onChange={setPicked}
        options={languages.map((l) => ({ value: l.code, title: <span lang={l.code}>{l.name}</span>, sub: <span lang={l.code}>{l.sample}</span> }))} />
      <Button size="lg" disabled={busy} onClick={go}><span lang={picked}>{languages.find((l) => l.code === picked)!.go}</span></Button>
      <span className="text-center text-xs leading-normal text-mute">{t("note")}</span>
    </Drawer>
  );
}
