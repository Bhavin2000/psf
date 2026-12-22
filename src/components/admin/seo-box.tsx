"use client";

import { useState } from "react";
import { pickSeo, type Seo, type Text } from "@/content/types";
import { LangText } from "./fields";
import { Box } from "./ui";

const langs = [["en", "English"], ["hi", "Hindi"], ["mr", "Marathi"]] as const;

/** Tells the editor which languages Google can't use yet. */
export function Untranslated({ texts }: { texts: Record<string, Text> }) {
  const gaps = langs.slice(1).flatMap(([l, name]) => { const m = Object.entries(texts).filter(([, t]) => !t[l]?.trim()).map(([k]) => k); return m.length ? [`${name}: ${m.join(" and ")}`] : []; });
  if (!gaps.length) return null;
  return <p role="note" className="rounded-xl bg-warm p-3 text-sm leading-normal text-warm-ink"><b>Not translated yet. {gaps.join(" · ")}.</b> Visitors see English there, and Google lists only the English page.</p>;
}

const Length = ({ n, best }: { n: number; best: number }) => <span className={n > best ? "font-bold text-warm-ink" : ""}>{n} letters{n > best && `. Google may cut it after about ${best}`}</span>;

/** Title and description for search results, with a preview. */
export function SeoBox({ value = {}, onChange, title, description, path, ngo }: { value?: Seo; onChange: (v: Seo) => void; title: Text; description: Text; path: string; ngo: string }) {
  const [lang, setLang] = useState<(typeof langs)[number][0]>("en");
  const t = `${pickSeo(value.title, title, lang)} · ${ngo}`, d = pickSeo(value.description, description, lang);
  return (
    <Box title="On Google" note="Optional. Left empty, Google gets the title and short summary. Use words people would type, such as the area and the kind of help.">
      <LangText label="Google title" value={value.title} onChange={(v) => onChange({ ...value, title: v })} />
      <LangText label="Google description" rows={2} value={value.description} onChange={(v) => onChange({ ...value, description: v })} />
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-[13px] font-bold text-body">Preview<div role="group" aria-label="Preview language" className="flex gap-0.5 rounded-lg bg-sand p-0.5">{langs.map(([l, name]) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className="min-h-7 rounded-md px-2 text-xs font-bold text-mute aria-pressed:bg-white aria-pressed:text-ink">{name}</button>)}</div></div>
        <div className="flex max-w-160 flex-col gap-0.5 rounded-xl border border-line p-4"><span className="text-xs text-mute">/{lang}{path}</span><span className="truncate text-lg text-[#1a0dab]">{t}</span><span className="line-clamp-2 text-sm leading-normal text-soft">{d}</span></div>
        <span className="text-xs text-mute">Title: <Length n={t.length} best={60} /> · Description: <Length n={d.length} best={155} /></span>
      </div>
    </Box>
  );
}
