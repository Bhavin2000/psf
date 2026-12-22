"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations("error");
  const c = useTranslations("common");
  useEffect(() => console.error(error), [error]);
  return (
    <section className="wrap flex max-w-150 flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">{t("crashed")}</h1><p className="text-soft">{t("crashedBody")}</p><Button onClick={() => retry()}>{c("retry")}</Button>
    </section>
  );
}
