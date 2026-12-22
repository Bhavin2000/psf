import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ResetForm } from "@/components/account/reset-form";
import { Card, Skeleton } from "@/components/ui/primitives";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("auth"), getLocale()]);
  return pageMeta(locale, "/reset-password", t("newTitle"), undefined, { noIndex: true });
}

export default async function ResetPage() {
  const t = await getTranslations("auth");
  return (
    <section className="wrap max-w-130 py-10 lg:py-16">
      <Card className="flex flex-col gap-4 p-5 lg:p-8"><h1 className="text-2xl font-extrabold">{t("newTitle")}</h1><Suspense fallback={<Skeleton className="h-36" />}><ResetForm /></Suspense></Card>
    </section>
  );
}
