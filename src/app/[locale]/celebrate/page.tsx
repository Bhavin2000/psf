import { getLocale, getTranslations } from "next-intl/server";
import { CelebrateForm } from "@/components/forms/celebrate-form";
import { Card, H2, PageHero } from "@/components/ui/primitives";
import { Link } from "@/i18n/navigation";
import { getActivePoll } from "@/lib/content";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("celebrate"), getLocale()]);
  return pageMeta(locale, "/celebrate", await seoTitle("celebrate"), t("intro"));
}

export default async function CelebratePage() {
  const [t, poll] = await Promise.all([getTranslations("celebrate"), getActivePoll()]);
  return (
    <>
      <PageHero tone="cream" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="lg:wrap grid items-start lg:grid-cols-[380px_1fr] lg:gap-12 lg:pb-16 lg:pt-12">
        <div className="flex flex-col gap-4 max-lg:bg-white max-lg:px-4 max-lg:py-5 lg:sticky lg:top-6 lg:gap-4.5">
          <H2>{t("how")}</H2>
          <ol className="flex flex-col gap-4">{([1, 2, 3, 4] as const).map((n) => <li key={n} className="flex gap-3"><span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-extrabold text-white">{n}</span><span className="flex flex-col gap-0.5 pt-0.75"><b className="text-[15px]">{t(`s${n}`)}</b><span className="text-[13px] leading-snug text-mute">{t(`s${n}Body`)}</span></span></li>)}</ol>
          {poll && <div className="rounded-2xl border border-line bg-white p-4 text-sm leading-relaxed text-soft max-lg:bg-canvas lg:p-4.5">{t.rich("openPoll", { link: (x) => <Link href="/events" className="font-semibold text-brand underline">{x}</Link> })}</div>}
        </div>
        <div className="flex flex-col gap-3 max-lg:px-4 max-lg:py-6"><Card className="flex flex-col gap-5 p-4.5 lg:p-8"><H2>{t("form")}</H2><CelebrateForm /></Card></div>
      </section>
    </>
  );
}
