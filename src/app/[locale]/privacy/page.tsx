import { getLocale, getTranslations } from "next-intl/server";
import { Eyebrow, PageHero } from "@/components/ui/primitives";
import { getSite } from "@/lib/site";
import { pick } from "@/content/types";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("policy"), getLocale()]);
  return pageMeta(locale, "/privacy", t("title"));
}

export default async function PrivacyPage() {
  const site = await getSite();
  const [t, locale] = await Promise.all([getTranslations("policy"), getLocale()]);
  const sections = site.policy.map((s, i) => ({ id: `s${i + 1}`, title: pick(s.title, locale), body: pick(s.body, locale) }));
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={<span className="text-[15px] text-mute">{t("updated", { date: site.policyUpdated })}</span>} />
      <section className="wrap grid items-start gap-14 pb-10 pt-5 lg:grid-cols-[260px_minmax(0,720px)] lg:pb-16 lg:pt-10">
        <nav aria-label={t("onPage")} className="hidden flex-col lg:sticky lg:top-6 lg:flex"><Eyebrow className="mb-2 text-brand">{t("onPage")}</Eyebrow>{sections.map((s) => <a key={s.id} href={`#${s.id}`} className="flex min-h-10 items-center text-[15px] font-semibold text-body hover:text-brand">{s.title}</a>)}</nav>
        <div className="flex flex-col gap-5 lg:gap-7">
          {site.policyIsDraft && <div className="rounded-xl bg-warm px-4.5 py-3.5 text-sm leading-normal text-[#6b3a0c]">{t("draft")}</div>}
          {sections.map((s) => <section key={s.id} id={s.id} className="flex flex-col gap-2"><h2 className="text-lg font-extrabold lg:text-[22px]">{s.title}</h2><p className="whitespace-pre-line text-[15px] leading-[1.7] text-body lg:text-[17px]">{s.body}</p></section>)}
        </div>
      </section>
    </>
  );
}
