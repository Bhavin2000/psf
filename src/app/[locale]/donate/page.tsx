import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { DonateForm, DonateFormFromUrl, type Fund } from "@/components/donate/donate-form";
import { PageHero } from "@/components/ui/primitives";
import { pick } from "@/content/types";
import { getUpcomingEvents } from "@/lib/content";
import { baseStats } from "@/lib/event-base";
import { shortDate } from "@/lib/format";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("donate"), getLocale()]);
  return pageMeta(locale, "/donate", await seoTitle("donate"), t("intro"));
}

export default async function DonatePage() {
  const [t, locale, upcoming] = await Promise.all([getTranslations("donate"), getLocale(), getUpcomingEvents()]);
  const funds: Fund[] = upcoming.map((e) => ({ slug: e.slug, title: pick(e.title, locale), date: shortDate(e.date, locale), goal: e.goal ?? 0, initial: baseStats(e) }));
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="wrap pt-5 lg:pb-16 lg:pt-10">
        {/* The static page already contains the form; the version that reads the link replaces it. */}
        <Suspense fallback={<DonateForm funds={funds} />}><DonateFormFromUrl funds={funds} /></Suspense>
      </section>
    </>
  );
}
