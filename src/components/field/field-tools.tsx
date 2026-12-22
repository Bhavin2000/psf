"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { receivePledge, setAttendance, submitFromField } from "@/lib/admin/operations";
import { uploadFile } from "@/lib/client/upload";
import { useAction } from "../admin/action";
import { Button } from "../ui/button";
import { Tabs } from "../ui/form";

const Problem = ({ text }: { text: string | null }) => text && <span role="alert" className="text-sm font-semibold text-danger">{text}</span>;

export function Attendance({ id, status }: { id: string; status: string }) {
  const t = useTranslations("field");
  const { busy, error, run } = useAction();
  const option = (value: "attended" | "no_show", label: string) => <button type="button" disabled={busy} aria-pressed={status === value} onClick={() => run(() => setAttendance(id, status === value ? "joined" : value))} className="min-h-11 rounded-full border border-field bg-white px-3.5 text-sm font-bold aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white disabled:opacity-60">{label}</button>;
  return <span className="flex flex-col items-end gap-1"><span className="flex gap-1.5">{option("attended", t("here"))}{option("no_show", t("missing"))}</span><Problem text={error} /></span>;
}

export function FieldReceive({ id, name, qty, received }: { id: string; name: string; qty: number; received: number }) {
  const t = useTranslations("field");
  const [n, setN] = useState("");
  const { busy, error, run } = useAction();
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3">
      <span className="flex justify-between gap-3"><b>{qty} {name}</b>{received > 0 && <span className="text-sm text-mute">{t("got", { n: received, total: qty })}</span>}</span>
      <div className="flex gap-2"><Button size="sm" className="flex-1" disabled={busy} onClick={() => run(() => receivePledge(id, qty))}>{t("gotAll")}</Button>
        <input inputMode="numeric" aria-label={name} placeholder="0" value={n} onChange={(e) => setN(e.target.value.replace(/\D/g, ""))} className="field !min-h-11 !w-18 text-center" /><Button size="sm" variant="secondary" disabled={busy || !n} onClick={() => run(() => receivePledge(id, Number(n)))}>{t("saveQty")}</Button></div>
      <Problem text={error} />
    </div>
  );
}

export function FieldUpload({ events }: { events: [string, string][] }) {
  const t = useTranslations("field");
  const [slug, setSlug] = useState(events[0][0]);
  const [kind, setKind] = useState<"photo" | "bill">("photo");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [uploading, setUploading] = useState(false);
  const [sent, setSent] = useState(false);
  const { busy, error, setError, run } = useAction();
  const take = async (file?: File) => {
    if (!file) return;
    setUploading(true); setError(null); setSent(false);
    try { setUrl(await uploadFile(file)); } catch (e) { setError(e instanceof Error ? e.message : ""); }
    setUploading(false);
  };
  return (
    <form className="flex flex-col gap-3.5" onSubmit={(e) => { e.preventDefault(); run(() => submitFromField({ eventSlug: slug, kind, url, note, amount: Number(amount) || null }), () => { setUrl(""); setNote(""); setAmount(""); setSent(true); }); }}>
      <Tabs label={t("add")} value={kind} onChange={setKind} tabs={[{ value: "photo", label: t("photo") }, { value: "bill", label: t("bill") }]} />
      {events.length > 1 && <select aria-label={t("title")} value={slug} onChange={(e) => setSlug(e.target.value)} className="field">{events.map(([s, n]) => <option key={s} value={s}>{n}</option>)}</select>}
      <label className="flex min-h-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-field bg-canvas font-bold text-brand focus-within:border-brand">
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- a private preview of what was just picked */}
        {url ? <img src={url} alt="" className="max-h-72 w-full object-contain" /> : t(uploading ? "uploading" : "take")}
      </label>
      {kind === "bill" && <label className="flex flex-col gap-1.5 text-sm font-bold">{t("amount")}<input required inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="field" /></label>}
      <label className="flex flex-col gap-1.5 text-sm font-bold">{t("note")}<input value={note} maxLength={200} placeholder={t("noteHint")} onChange={(e) => setNote(e.target.value)} className="field" /></label>
      <Problem text={error} />{sent && <p role="status" className="rounded-xl bg-brand-soft p-3 text-sm font-semibold text-brand">{t("sent")}</p>}
      <Button type="submit" disabled={!url || busy || uploading}>{t("send")}</Button>
    </form>
  );
}
