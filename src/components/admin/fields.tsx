"use client";

import { useId, useState, type ReactNode } from "react";
import type { Text } from "@/content/types";
import { uploadFile } from "@/lib/client/upload";
import { cn } from "@/lib/cn";
import { Button } from "../ui/button";
import { Close } from "../ui/icons";
import { Photo } from "../ui/primitives";

const labelClass = "text-[13px] font-bold text-body";
const Hint = ({ children }: { children?: ReactNode }) => (children ? <span className="text-xs leading-normal text-mute">{children}</span> : null);

export function Line({ label, value, onChange, hint, type = "text", className, ...rest }: { label: string; value: string; onChange: (v: string) => void; hint?: ReactNode; type?: string; className?: string; placeholder?: string; disabled?: boolean; list?: string }) {
  const id = useId();
  return <div className={cn("flex flex-col gap-1.5", className)}><label htmlFor={id} className={labelClass}>{label}</label><input id={id} type={type} className="field !text-[15px] disabled:bg-sand" value={value} onChange={(e) => onChange(e.target.value)} {...rest} /><Hint>{hint}</Hint></div>;
}

export const Num = ({ value, onChange, ...p }: { label: string; value: number | undefined; onChange: (v: number) => void; hint?: ReactNode; className?: string }) => (
  <Line {...p} value={value ? String(value) : ""} placeholder="0" onChange={(v) => onChange(Number(v.replace(/\D/g, "").slice(0, 9)))} />
);

export function Pick<T extends string>({ label, value, onChange, options, hint, className }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][]; hint?: ReactNode; className?: string }) {
  const id = useId();
  return <div className={cn("flex flex-col gap-1.5", className)}><label htmlFor={id} className={labelClass}>{label}</label><select id={id} className="field !text-[15px]" value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select><Hint>{hint}</Hint></div>;
}

export const Tick = ({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) => (
  <label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2.5 text-[15px]"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-brand" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span className="flex flex-col gap-0.5">{label}<Hint>{hint}</Hint></span></label>
);

const langs = [["en", "EN", "English"], ["hi", "हिं", "Hindi"], ["mr", "मरा", "Marathi"]] as const;

/** One text in three languages. A dot marks a language that is still empty; the site shows English there. */
export function LangText({ label, value, onChange, rows, hint, className }: { label: string; value: Text | undefined; onChange: (v: Text) => void; rows?: number; hint?: ReactNode; className?: string }) {
  const id = useId();
  const [lang, setLang] = useState<(typeof langs)[number][0]>("en");
  const v = value ?? { en: "" };
  const input = { id, lang, className: cn("field !text-[15px]", !!rows && "resize-y py-2.5 leading-normal"), value: v[lang] ?? "", placeholder: lang === "en" ? "" : v.en.slice(0, 80), onChange: (e: { target: { value: string } }) => onChange({ ...v, [lang]: e.target.value }) };
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-end justify-between gap-2">
        <label htmlFor={id} className={labelClass}>{label}</label>
        <div role="group" aria-label={`${label}: language`} className="flex gap-0.5 rounded-lg bg-sand p-0.5">
          {langs.map(([code, short, name]) => <button key={code} type="button" aria-pressed={lang === code} aria-label={`${name}${v[code]?.trim() ? "" : ", empty"}`} onClick={() => setLang(code)} className="relative min-h-7 min-w-9 rounded-md px-2 text-xs font-bold text-mute aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm">{short}{!v[code]?.trim() && <span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-[#d98a3d]" />}</button>)}
        </div>
      </div>
      {rows ? <textarea rows={rows} {...input} /> : <input type="text" {...input} />}
      <Hint>{hint}</Hint>
    </div>
  );
}

/** Rows that can be added, removed and moved. */
export function List<T>({ label, items, onChange, blank, add, children, hint }: { label: string; items: T[]; onChange: (v: T[]) => void; blank: () => T; add: string; hint?: ReactNode; children: (item: T, set: (v: T) => void, i: number) => ReactNode }) {
  const move = (i: number, by: number) => { const c = [...items]; [c[i], c[i + by]] = [c[i + by], c[i]]; onChange(c); };
  const icon = "flex size-9 items-center justify-center rounded-lg text-mute hover:bg-sand hover:text-ink disabled:opacity-30";
  return (
    <fieldset className="flex min-w-0 flex-col gap-2.5">
      <legend className={cn(labelClass, "mb-2")}>{label} {hint && <span className="font-medium text-mute">{hint}</span>}</legend>
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-1.5 rounded-xl border border-line bg-[#fbfaf7] p-3">
          <div className="grid min-w-0 flex-1 gap-3">{children(item, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}</div>
          <div className="flex shrink-0 flex-col">
            <button type="button" aria-label={`Move ${i + 1} up`} disabled={!i} onClick={() => move(i, -1)} className={icon}>↑</button>
            <button type="button" aria-label={`Move ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} className={icon}>↓</button>
            <button type="button" aria-label={`Remove ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))} className={cn(icon, "hover:text-danger")}><Close size={16} /></button>
          </div>
        </div>
      ))}
      <Button size="sm" variant="secondary" className="self-start" onClick={() => onChange([...items, blank()])}>{add}</Button>
    </fieldset>
  );
}

function useUpload(done: (urls: string[]) => void) {
  const [state, setState] = useState<{ busy?: number; error?: string }>({});
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    const urls: string[] = [];
    try {
      for (const [i, f] of [...files].entries()) { setState({ busy: files.length - i }); urls.push(await uploadFile(f)); }
      setState({});
    } catch (e) { setState({ error: e instanceof Error ? e.message : "Upload failed" }); }
    if (urls.length) done(urls);
  };
  return { ...state, pick };
}

const UploadButton = ({ text, busy, onPick, multiple, accept }: { text: string; busy?: number; onPick: (f: FileList | null) => void; multiple?: boolean; accept: string }) => (
  <label className="flex min-h-10 w-fit cursor-pointer items-center rounded-full border-[1.5px] border-[#cfc9bc] bg-white px-4 text-sm font-bold hover:border-ink has-focus-visible:outline-3 has-focus-visible:outline-brand">
    <input type="file" className="sr-only" accept={accept} multiple={multiple} disabled={!!busy} onChange={(e) => { onPick(e.target.files); e.target.value = ""; }} />{busy ? `Uploading… ${busy} left` : text}
  </label>
);
const IMAGES = "image/jpeg,image/png,image/webp";

/** One photo or PDF. */
export function FileInput({ label, value, onChange, pdf, hint, className }: { label: string; value: string | null; onChange: (v: string | null) => void; pdf?: boolean; hint?: ReactNode; className?: string }) {
  const up = useUpload((u) => onChange(u[0]));
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className={labelClass}>{label}</span>
      <div className="flex items-center gap-3">
        {value && !value.endsWith(".pdf") && <Photo src={value} alt="" sizes="120px" className="aspect-4/3 !w-28 shrink-0 rounded-lg" />}
        {value?.endsWith(".pdf") && <a href={value} target="_blank" rel="noopener" className="text-sm font-bold text-brand underline">Open PDF</a>}
        <UploadButton text={value ? "Replace" : pdf ? "Upload PDF or photo" : "Upload photo"} busy={up.busy} onPick={up.pick} accept={pdf ? `${IMAGES},application/pdf` : IMAGES} />
        {value && <button type="button" onClick={() => onChange(null)} className="min-h-10 text-sm font-bold text-danger">Remove</button>}
      </div>
      {up.error && <span role="alert" className="text-xs font-semibold text-danger">{up.error}</span>}
      <Hint>{hint}</Hint>
    </div>
  );
}

export function PhotoGrid({ label, value, onChange, hint, tall }: { label: string; value: (string | null)[]; onChange: (v: (string | null)[]) => void; hint?: ReactNode; tall?: boolean }) {
  const up = useUpload((u) => onChange([...value.filter(Boolean), ...u]));
  return (
    <div className="flex flex-col gap-2">
      <span className={labelClass}>{label}</span><Hint>{hint}</Hint>
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
          {value.map((v, i) => (
            <div key={`${v}${i}`} className="relative">
              <Photo src={v} alt={`${label} ${i + 1}`} label="Empty" sizes="140px" className={cn("rounded-lg", tall ? "aspect-3/4" : "aspect-square")} />
              <button type="button" aria-label={`Remove ${label} ${i + 1}`} onClick={() => onChange(value.filter((_, k) => k !== i))} className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-full bg-white shadow"><Close size={14} /></button>
              {i > 0 && <button type="button" aria-label={`Move ${label} ${i + 1} earlier`} onClick={() => { const c = [...value]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; onChange(c); }} className="absolute bottom-1 left-1 flex size-8 items-center justify-center rounded-full bg-white text-sm font-bold shadow">←</button>}
            </div>
          ))}
        </div>
      )}
      <UploadButton text="Add photos" busy={up.busy} onPick={up.pick} multiple accept={IMAGES} />
      {up.error && <span role="alert" className="text-xs font-semibold text-danger">{up.error}</span>}
    </div>
  );
}

/** Turns a title into a web address. */
export const toSlug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
