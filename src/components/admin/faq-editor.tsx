"use client";

import { useState } from "react";
import type { Faq } from "@/content/faqs";
import { saveFaqs } from "@/lib/admin/content";
import { useAction } from "./action";
import { LangText, List, Pick, Tick } from "./fields";
import { SaveBar } from "./save-bar";
import { Box } from "./ui";

type Row = { data: Faq; published: boolean };

export function FaqEditor({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <div className="flex flex-col gap-4">
      <Box title="Questions" note="Shown on the site in this order. Use the arrows to move one.">
        <List<Row> label="" items={rows} add="Add question" blank={() => ({ data: { topic: "money", q: { en: "" }, a: { en: "" } }, published: true })} onChange={(v) => { setRows(v); setDirty(true); setSaved(false); }}>
          {(r, set) => {
            const up = (d: Partial<Faq>) => set({ ...r, data: { ...r.data, ...d } });
            return <>
              <div className="grid gap-3 lg:grid-cols-[3fr_1fr]"><LangText label="Question" value={r.data.q} onChange={(q) => up({ q })} /><Pick label="Topic" value={r.data.topic} onChange={(topic) => up({ topic })} options={[["money", "Donations"], ["items", "Items"], ["vol", "Volunteering"], ["trust", "Trust"], ["cele", "Celebrate"]]} /></div>
              <LangText label="Answer" rows={3} value={r.data.a} onChange={(a) => up({ a })} />
              <div className="flex flex-wrap gap-x-6"><Tick label="Show on the site" checked={r.published} onChange={(published) => set({ ...r, published })} /><Tick label="Only while 80G is on" checked={!!r.data.needs80G} onChange={(needs80G) => up({ needs80G })} /></div>
            </>;
          }}
        </List>
      </Box>
      <SaveBar dirty={dirty} busy={busy} error={error} saved={saved} onSave={() => run(() => saveFaqs(rows), () => { setDirty(false); setSaved(true); })} label="Save & publish" />
    </div>
  );
}
