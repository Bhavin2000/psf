"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { FaqTopic } from "@/content/faqs";
import { Eyebrow } from "../ui/primitives";

type Item = { topic: FaqTopic; q: string; a: string };

export function FaqList({ items, topics, aside }: { items: Item[]; topics: FaqTopic[]; aside: React.ReactNode }) {
  const t = useTranslations("faq");
  const [topic, setTopic] = useState<FaqTopic | "all">("all");
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[280px_1fr] lg:gap-12">
      <div className="flex min-w-0 flex-col gap-1.5 lg:sticky lg:top-6">
        <Eyebrow className="mb-1.5 hidden text-brand lg:block">{t("topics")}</Eyebrow>
        <div role="group" aria-label={t("topics")} className="flex gap-2 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-1 max-lg:[scrollbar-width:none] lg:flex-col lg:gap-1.5">
          {(["all", ...topics] as const).map((x) => (
            <button key={x} type="button" aria-pressed={topic === x} onClick={() => setTopic(x)}
              className="min-h-11 shrink-0 rounded-full border-[1.5px] border-field bg-white px-4 text-left text-sm font-bold text-body aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white lg:rounded-xl lg:border-0 lg:bg-transparent lg:text-[15px] lg:hover:bg-sand lg:aria-pressed:bg-brand-soft lg:aria-pressed:text-brand-ink">{t(x)}</button>
          ))}
        </div>
        <div className="hidden lg:mt-5 lg:block">{aside}</div>
      </div>
      <div key={topic} className="flex flex-col gap-2.5 lg:gap-3">
        {items.filter((f) => topic === "all" || f.topic === topic).map((f, i) => (
          // Same name = opening one closes the others, without any script.
          <details key={f.q} name="faq" open={i === 0 && topic === "all"} className="group overflow-hidden rounded-[18px] border border-line bg-white">
            <summary className="flex min-h-16 list-none items-center gap-4 px-4 py-4 lg:px-5.5 [&::-webkit-details-marker]:hidden">
              <span className="flex flex-1 flex-col gap-1"><span className="text-[11px] font-extrabold uppercase tracking-[.06em] text-brand">{t(f.topic)}</span><b className="text-base leading-snug lg:text-[17px]">{f.q}</b></span>
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-canvas text-xl font-bold before:content-['+'] group-open:before:content-['−']" />
            </summary>
            <p className="max-w-190 px-4 pb-5 text-[15px] leading-relaxed text-body lg:px-5.5 lg:text-base">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}
