"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { Category } from "@/content/posts";
import { Button } from "../ui/button";

const PAGE = 5;

/** Cards are rendered on the server; this only decides which are visible. */
export function BlogFilter({ categories, cards }: { categories: readonly Category[]; cards: { slug: string; category: Category; featured: ReactNode; small: ReactNode }[] }) {
  const t = useTranslations("blog");
  const [cat, setCat] = useState<Category | "all">("all");
  const [n, setN] = useState(PAGE);
  const list = cards.filter((c) => cat === "all" || c.category === cat);
  return (
    <>
      <section className="bg-white max-lg:border-b max-lg:border-line">
        <div role="group" aria-label={t("eyebrow")} className="wrap flex gap-2 overflow-x-auto pb-4 [scrollbar-width:none] lg:pb-11">
          {(["all", ...categories] as const).map((x) => (
            <button key={x} type="button" aria-pressed={cat === x} onClick={() => { setCat(x); setN(PAGE); }} className="min-h-10 shrink-0 rounded-full border-[1.5px] border-field bg-white px-4 text-sm font-bold text-body aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white">{t(x)}</button>
          ))}
        </div>
      </section>
      <section className="wrap flex flex-col gap-6 pt-5 lg:pt-10">
        {!list.length && <p className="text-mute">{t("none")}</p>}
        {list[0]?.featured}
        {list.length > 1 && <div className="grid lg:grid-cols-4 lg:gap-5">{list.slice(1, n).map((c) => <div key={c.slug} className="max-lg:border-b max-lg:border-line max-lg:py-3.5">{c.small}</div>)}</div>}
        {list.length > n && <Button variant="secondary" className="lg:self-center" onClick={() => setN(n + 4)}>{t("more")}</Button>}
      </section>
    </>
  );
}
