"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assignPickup, eventFromCelebration, receivePledge, updateCelebration } from "@/lib/admin/operations";
import { Button } from "../ui/button";
import { ActionButton, useAction } from "./action";

/** "3 of 10 arrived" with a number box, for one pledged item. */
export function ReceiveItem({ id, name, qty, received, labels = { save: "Save", all: "All arrived" } }: { id: string; name: string; qty: number; received: number; labels?: { save: string; all: string } }) {
  const [n, setN] = useState(String(received || ""));
  const { busy, error, run } = useAction();
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2"><span className="flex-1 basis-full font-semibold lg:basis-32">{qty} {name}</span>
        {received < qty && <Button size="sm" disabled={busy} onClick={() => run(() => receivePledge(id, qty), () => setN(String(qty)))}>{labels.all}</Button>}
        <input inputMode="numeric" aria-label={`${name}: how many arrived`} value={n} placeholder="0" onChange={(e) => setN(e.target.value.replace(/\D/g, ""))} className="field !min-h-10 !w-16 !px-2 text-center" />
        <Button size="sm" variant="secondary" disabled={busy || Number(n) === received} onClick={() => run(() => receivePledge(id, Number(n)))}>{labels.save}</Button>
      </div>
      {error && <span role="alert" className="text-xs font-semibold text-danger">{error}</span>}
    </div>
  );
}

export function AssignPickup({ groupId, value, people }: { groupId: string; value: string; people: [string, string][] }) {
  const { busy, error, run } = useAction();
  return <span className="flex flex-col gap-1"><select aria-label="Who collects it" disabled={busy} value={value} onChange={(e) => { const v = e.target.value; run(() => assignPickup(groupId, v)); }} className="field !min-h-10 !text-sm"><option value="">Nobody yet</option>{people.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>{error && <span role="alert" className="text-xs text-danger">{error}</span>}</span>;
}

type S = Parameters<typeof updateCelebration>[1];
export function CelebrationForm({ id, status, note, eventSlug }: { id: string; status: S; note: string; eventSlug: string | null }) {
  const [s, setS] = useState(status);
  const [n, setN] = useState(note);
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 lg:grid-cols-[220px_1fr]">
        <label className="flex flex-col gap-1.5 text-[13px] font-bold">Status<select value={s} onChange={(e) => setS(e.target.value as S)} className="field !text-[15px] font-normal">{([["submitted", "New"], ["in_review", "In review"], ["in_poll", "In poll"], ["approved", "Approved"], ["declined", "Declined"], ["done", "Done"]] as const).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label className="flex flex-col gap-1.5 text-[13px] font-bold">Note to the person<input value={n} onChange={(e) => setN(e.target.value)} placeholder="Sent by email when approved, declined or put to a vote" className="field !text-[15px] font-normal" /></label>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <Button size="sm" disabled={busy || (s === status && n === note)} onClick={() => run(() => updateCelebration(id, s, n))}>Save</Button>
        <ActionButton action={async () => { const r = await eventFromCelebration(id); if (r.ok) router.push(`/admin/events/${r.slug}`); return r; }}>{eventSlug ? "Open its event" : "Create event from this"}</ActionButton>
        <Button size="sm" variant="secondary" onClick={() => router.push(`/admin/polls/new?celebration=${id}`)}>Start a poll</Button>
        {error && <span role="alert" className="text-xs font-semibold text-danger">{error}</span>}
      </div>
    </div>
  );
}
