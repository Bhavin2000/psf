import { getLocale, getTranslations } from "next-intl/server";
import { FaqList } from "@/components/forms/faq-list";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/primitives";
import { WhatsAppChat } from "@/components/whatsapp-chat";
import { getSite } from "@/lib/site";
import { faqTopics } from "@/content/faqs";
import { pick } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { faqPage } from "@/lib/structured-data";
import { getFaqs } from "@/lib/content";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("seo"), getLocale()]);
  return pageMeta(locale, "/faq", await seoTitle("faq"), t("faqDescription"));
}

export default async function FaqPage() {
  const site = await getSite();
  const [t, locale, faqs] = await Promise.all([getTranslations("faq"), getLocale(), getFaqs()]);
  const items = faqs.map((f) => ({ topic: f.topic, q: pick(f.q, locale), a: pick(f.a, locale) }));
  return (
    <>
      <JsonLd data={faqPage(items)} />
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="wrap pb-8 pt-4 lg:pb-16 lg:pt-10">
        <FaqList items={items} topics={faqTopics.filter((x) => items.some((i) => i.topic === x))} aside={
          <div className="flex flex-col gap-2.5 rounded-[18px] bg-brand p-5 text-white"><b className="text-[17px] font-extrabold">{t("still")}</b><span className="text-sm text-brand-pale">{t("stillBody")}</span>{site.whatsapp ? <WhatsAppChat variant="inverse">{t("ask")}</WhatsAppChat> : <ButtonLink href="/volunteer" variant="inverse">{t("askContact")}</ButtonLink>}</div>
        } />
      </section>
    </>
  );
}
