"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Saved } from "@/lib/admin/content";
import { Button, type ButtonStyle } from "../ui/button";

/** Runs a server action and says what went wrong. Used for everything that isn't a form. */
export function useAction() {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (work: () => Promise<Saved>, then?: (r: Saved & { ok: true }) => void) => start(async () => {
    setError(null);
    try {
      const r = await work();
      if (!r.ok) return setError(r.error);
      then?.(r);
      router.refresh();
    } catch { setError("That didn't work. Check your connection, or log in again."); }
  });
  return { busy, error, setError, run };
}

/** `confirm` turns the first tap into a question, for things that are hard to undo. */
export function ActionButton({ action, children, confirm, ...style }: { action: () => Promise<Saved>; children: React.ReactNode; confirm?: string } & ButtonStyle) {
  const { busy, error, run } = useAction();
  const [asking, setAsking] = useState(false);
  return (
    <span className="inline-flex flex-col gap-1">
      {asking ? (
        <span className="flex flex-wrap items-center gap-2 text-sm"><b>{confirm}</b><Button size="sm" disabled={busy} onClick={() => run(action, () => setAsking(false))}>Yes</Button><Button size="sm" variant="secondary" onClick={() => setAsking(false)}>No</Button></span>
      ) : <Button size="sm" variant="secondary" {...style} disabled={busy} onClick={() => (confirm ? setAsking(true) : run(action))}>{children}</Button>}
      {error && <span role="alert" className="text-xs font-semibold text-danger">{error}</span>}
    </span>
  );
}
