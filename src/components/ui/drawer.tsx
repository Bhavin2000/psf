"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Close } from "./icons";

/**
 * Slide-up sheet on phones, side panel on desktop. A native <dialog>, so focus trapping,
 * Esc and stacking come from the browser.
 */
export function Drawer({ open, onClose, title, subtitle, back, children }: { open: boolean; onClose: () => void; title: string; subtitle?: ReactNode; back?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useTranslations("common");
  useEffect(() => {
    const d = ref.current;
    if (!open || !d) return;
    d.showModal();
    // Also runs when Next.js keeps a page in the background after navigating away:
    // a dialog left open there would block clicks on the new page.
    return () => d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="drawer" aria-label={title} onClose={(e) => !e.currentTarget.open && onClose()} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto overscroll-contain px-5 pb-6 pt-2.5 lg:px-9 lg:pb-8 lg:pt-6">
        <span aria-hidden="true" className="mx-auto h-1 w-10 shrink-0 rounded-full bg-field lg:hidden" />
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 pt-1">
            {back}
            <h2 className="text-[23px] font-extrabold leading-tight tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm leading-normal text-soft">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={t("close")} className="-mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-sand"><Close size={22} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/**
 * State for a lazily loaded drawer. Render it as
 *   {d.used && <SomeDrawer key={d.count} open={d.open} onClose={d.hide} />}
 * Each show() starts with a fresh form, and hide() lets the closing animation finish.
 */
export function useDrawer() {
  const [s, set] = useState({ open: false, count: 0 });
  return {
    open: s.open,
    count: s.count,
    used: s.count > 0,
    show: () => set((p) => ({ open: true, count: p.count + 1 })),
    hide: () => set((p) => ({ ...p, open: false })),
  };
}
