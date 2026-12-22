"use client";

import { Children, useState, type ReactNode } from "react";
import { Button } from "./button";

/** Shows the first few children and reveals the rest in steps. */
export function ShowMore({ first, step = first, label, className, children }: { first: number; step?: number; label: string; className?: string; children: ReactNode }) {
  const [n, setN] = useState(first);
  const all = Children.toArray(children);
  return (
    <>
      <div className={className}>{all.slice(0, n)}</div>
      {all.length > n && <Button variant="secondary" className="mt-2 max-lg:w-full lg:self-center" onClick={() => setN(n + step)}>{label}</Button>}
    </>
  );
}
