"use client";

import { useEffect, type ReactNode } from "react";
import { Button } from "../ui/button";

let leaving = false;
/** A full page load on purpose: Next.js keeps visited pages alive, so "New event" would still hold the old text. */
export function leaveTo(url: string) {
  leaving = true;
  location.assign(url);
}

/** Sticks to the bottom of every editor. Warns before leaving with unsaved changes. */
export function SaveBar({ dirty, busy, error, saved, onSave, label = "Save", children }: { dirty: boolean; busy: boolean; error: string | null; saved: boolean; onSave: () => void; label?: string; children?: ReactNode }) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { if (!leaving) e.preventDefault(); };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:-mx-8 lg:px-8">
      <Button disabled={busy || !dirty} onClick={onSave}>{busy ? "Saving…" : label}</Button>{children}
      <span role="status" className={error ? "text-sm font-semibold text-danger" : "text-sm text-mute"}>{error ?? (dirty ? "Unsaved changes" : saved ? "Saved" : "")}</span>
    </div>
  );
}
