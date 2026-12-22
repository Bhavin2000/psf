"use client";

import { useState } from "react";
import type { PollContent } from "@/content/events";
import { savePoll } from "@/lib/admin/content";
import { useAction } from "./action";
import { LangText, Line, List, Num, toSlug } from "./fields";
import { leaveTo, SaveBar } from "./save-bar";
import { Box } from "./ui";

export function PollEditor({ initial, isNew, celebrationId }: { initial: PollContent; isNew: boolean; celebrationId?: string }) {
  const [p, setP] = useState(initial);
  const [dirty, setDirty] = useState(isNew);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  const up = (x: Partial<PollContent>) => { setP({ ...p, ...x }); setDirty(true); setSaved(false); };
  return (
    <div className="flex flex-col gap-4">
      <Box title="Poll" note={isNew ? "The site shows one poll at a time. Starting this one closes the current poll." : undefined}>
        <LangText label="Question" rows={2} value={p.question} onChange={(question) => up({ question })} />
        <Line className="max-w-xs" label="Last day to vote" type="date" value={p.closesOn} onChange={(closesOn) => up({ closesOn })} />
        <List label="Options" items={p.options} add="Add option" blank={() => ({ key: "", label: { en: "" }, offlineVotes: 0 })} onChange={(options) => up({ options })}>
          {(o, set, i) => <div className="grid gap-3 lg:grid-cols-[3fr_1fr]"><LangText label="Option" value={o.label} onChange={(label) => set({ ...o, label, key: !isNew && initial.options[i]?.key === o.key ? o.key : toSlug(label.en) })} /><Num label="Votes from elsewhere" value={o.offlineVotes} onChange={(offlineVotes) => set({ ...o, offlineVotes })} /></div>}
        </List>
      </Box>
      <SaveBar dirty={dirty} busy={busy} error={error} saved={saved} label={isNew ? "Start poll" : "Save"} onSave={() => run(() => savePoll(p, isNew, celebrationId), () => { setDirty(false); setSaved(true); if (isNew) leaveTo("/admin/polls"); })} />
    </div>
  );
}
