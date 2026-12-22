"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useDrawer } from "../ui/drawer";
import { ChevronDown, Globe } from "../ui/icons";
import { languages } from "./languages";

const LanguageDrawer = dynamic(() => import("./language-drawer"), { ssr: false });

export function LanguageButton() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const current = languages.find((l) => l.code === locale)!;
  const d = useDrawer();
  return (
    <>
      <button type="button" onClick={d.show} aria-haspopup="dialog" aria-label={t("language", { name: current.name })} className="flex h-11 items-center gap-1 rounded-full border border-track px-2.5 text-[13px] font-bold hover:border-ink lg:gap-1.5 lg:px-3.5 lg:text-sm">
        <Globe size={17} />{current.short}<ChevronDown size={12} className="hidden lg:block" />
      </button>
      {d.used && <LanguageDrawer key={d.count} open={d.open} onClose={d.hide} />}
    </>
  );
}
