"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { config } from "@/config/site";
import { cn } from "@/lib/cn";
import { rupees } from "@/lib/format";

/** Turns an error key from validation or the server into a sentence. */
export function useErrorText() {
  const t = useTranslations("errors");
  return (key?: string | null) =>
    key ? (t.has(key as "generic") ? t(key as "amountMin", { min: rupees(config.minDonation), max: rupees(config.maxDonation) }) : t("generic")) : undefined;
}

type Base = { label: ReactNode; note?: ReactNode; error?: string; className?: string };
const Label = ({ id, label, note }: { id: string; label: ReactNode; note?: ReactNode }) => (
  <label htmlFor={id} className="text-[13px] font-bold text-body">{label} {note && <span className="font-medium text-mute">{note}</span>}</label>
);
const ErrorLine = ({ id, error }: { id: string; error?: string }) => (error ? <span id={`${id}-e`} className="text-[13px] font-semibold text-danger">{error}</span> : null);

export function Field({ label, note, error, className, ...input }: Base & Omit<ComponentProps<"input">, "className">) {
  const id = useId();
  const text = useErrorText()(error);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label {...{ id, label, note }} />
      <input id={id} className="field" aria-invalid={!!text} aria-describedby={text && `${id}-e`} {...input} />
      <ErrorLine id={id} error={text} />
    </div>
  );
}

export function TextArea({ label, note, error, className, ...input }: Base & Omit<ComponentProps<"textarea">, "className">) {
  const id = useId();
  const text = useErrorText()(error);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label {...{ id, label, note }} />
      <textarea id={id} rows={3} className="field resize-y py-3" aria-invalid={!!text} aria-describedby={text && `${id}-e`} {...input} />
      <ErrorLine id={id} error={text} />
    </div>
  );
}

export function FormError({ error }: { error?: string | null }) {
  const text = useErrorText()(error);
  return <div role="alert" className={text ? "rounded-xl bg-[#fbe9e6] px-3.5 py-3 text-sm font-semibold leading-normal text-danger" : "hidden"}>{text}</div>;
}

export const FormNote = ({ children }: { children: ReactNode }) => <div role="status" className="rounded-xl bg-brand-soft px-4 py-3.5 text-[15px] leading-normal text-brand-ink">{children}</div>;

type Option<T extends string> = { value: T; title: ReactNode; sub?: ReactNode };
const legendClass = "mb-2 text-[13px] font-bold text-body";

/** Bordered cards where one can be chosen. Real radio buttons underneath, so arrow keys work. */
export function RadioCards<T extends string>({ legend, hideLegend, options, value, onChange, dot, className }: { legend: ReactNode; hideLegend?: boolean; options: Option<T>[]; value: T; onChange: (v: T) => void; dot?: boolean; className?: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className={hideLegend ? "sr-only" : legendClass}>{legend}</legend>
      <div className={cn("grid gap-2", className ?? "grid-cols-2")}>
        {options.map((o) => (
          <label key={o.value} className="group flex min-h-14 cursor-pointer items-center gap-3 rounded-[14px] border-2 border-track bg-white px-3.5 py-2.5 has-checked:border-brand has-checked:bg-brand-tint has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            {dot && <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-[#b9b3a6] group-has-checked:border-brand"><span className="size-2.5 rounded-full group-has-checked:bg-brand" /></span>}
            <span className="flex flex-col gap-0.5"><b className={dot ? "text-base font-extrabold" : "text-sm"}>{o.title}</b>{o.sub && <span className="text-[13px] leading-snug text-mute">{o.sub}</span>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Rounded chips. Pass a string value for "pick one", an array for "pick any". */
export function Chips<T extends string>({ legend, options, value, onChange, error }: { legend: ReactNode; options: { value: T; label: string }[]; value: T | T[]; onChange: (v: T) => void; error?: string }) {
  const name = useId();
  const many = Array.isArray(value);
  const text = useErrorText()(error);
  return (
    <fieldset>
      <legend className={legendClass}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-10.5 cursor-pointer items-center rounded-full border-[1.5px] border-field bg-white px-4 text-sm font-bold text-body has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
            <input type={many ? "checkbox" : "radio"} name={name} className="sr-only" checked={many ? value.includes(o.value) : value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
      {text && <p className="mt-1.5 text-[13px] font-semibold text-danger">{text}</p>}
    </fieldset>
  );
}

export function Checkbox({ children, ...input }: Omit<ComponentProps<"input">, "type">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
      <input type="checkbox" className="size-5 shrink-0 accent-brand" {...input} />{children}
    </label>
  );
}

export function Tabs<T extends string>({ label, tabs, value, onChange }: { label: string; tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const move = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (i + step + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="grid gap-1 rounded-xl bg-sand p-1" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
      {tabs.map((t, i) => (
        <button key={t.value} type="button" role="tab" aria-selected={t.value === value} tabIndex={t.value === value ? 0 : -1} onClick={() => onChange(t.value)} onKeyDown={(e) => move(e, i)}
          className="min-h-10 rounded-[9px] px-1 text-[13px] font-bold text-mute aria-selected:bg-white aria-selected:text-ink aria-selected:shadow-sm">
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className="relative h-8 w-13 shrink-0 rounded-full bg-[#8f8a7e] transition-colors aria-checked:bg-brand">
      <span className={cn("absolute left-0.75 top-0.75 size-6.5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}
