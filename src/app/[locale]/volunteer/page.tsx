import { getLocale, getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/forms/contact-form";
import { Card, Eyebrow, PageHero, Row } from "@/components/ui/primitives";
import { WhatsAppChat } from "@/components/whatsapp-chat";
import { getSite } from "@/lib/site";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("contact"), getLocale()]);
  return pageMeta(locale, "/volunteer", await seoTitle("volunteer"), t("intro"));
}

export default async function VolunteerPage() {
  const site = await getSite();
  const t = await getTranslations("contact");
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="wrap grid items-start gap-5 pb-8 pt-5 lg:grid-cols-2 lg:gap-8 lg:pb-16 lg:pt-10">
        <Card className="flex flex-col gap-4 p-4.5 lg:p-8"><h2 className="text-xl font-extrabold">{t("form")}</h2><ContactForm /></Card>
        <div className="flex min-w-0 flex-col gap-4">
          {(site.phone || site.email || site.city || site.whatsapp) && <Card className="flex flex-col p-4.5 lg:px-8 lg:py-7">
            <Eyebrow>{t("reach")}</Eyebrow>
            <div className="mt-1">{[[t("phoneLabel"), site.phone], [t("emailLabel"), site.email], [t("addressLabel"), [site.addressLine, site.city].filter(Boolean).join(", ")]].filter(([, v]) => v).map(([k, v]) => <Row key={k} label={<span className="text-mute">{k}</span>} className="py-3.5 lg:text-base"><b>{v}</b></Row>)}</div>
            <WhatsAppChat className="mt-3 lg:self-start">{t("chat")}</WhatsAppChat>
          </Card>}
          {site.mapEmbedUrl ? <iframe title={t("map")} src={site.mapEmbedUrl} loading="lazy" className="aspect-video w-full rounded-[20px] border-0" /> : null}
        </div>
      </section>
    </>
  );
}
