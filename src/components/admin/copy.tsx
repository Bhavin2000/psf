"use client";
import { useState } from "react";
export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="min-h-8 text-left font-bold text-brand" onClick={async () => { await navigator.clipboard.writeText(url); setDone(true); }}>{done ? "Copied" : "Copy address"}</button>;
}
