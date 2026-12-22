"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ retry }: { error: Error; retry: () => void }) {
  return <div className="flex flex-col items-start gap-3 py-10"><h1 className="text-2xl font-extrabold">This page didn&apos;t load</h1><p className="text-soft">Nothing was changed. Try again, or check the server log if it keeps happening.</p><Button onClick={() => retry()}>Try again</Button></div>;
}
