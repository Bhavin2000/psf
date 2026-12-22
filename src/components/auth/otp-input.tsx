"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/**
 * Looks like six boxes but is one real input laid over them, so typing, pasting,
 * screen readers and the phone's "fill code from message" all just work.
 */
export function OtpInput({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const t = useTranslations("auth");
  return (
    <div className="group relative grid grid-cols-6 gap-2">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} aria-hidden="true" className={cn("flex h-13.5 items-center justify-center rounded-xl border-[1.5px] bg-white text-[22px] font-extrabold", invalid ? "border-danger" : "border-field", i === Math.min(value.length, 5) && "group-focus-within:border-brand group-focus-within:ring-2 group-focus-within:ring-brand/30")}>
          {value[i]}
        </span>
      ))}
      <input autoFocus type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label={t("emailCode")} aria-invalid={invalid} value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        onPaste={(e) => { e.preventDefault(); onChange(e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)); }}
        className="absolute inset-0 h-full w-full cursor-text text-[16px] opacity-0" />
    </div>
  );
}
