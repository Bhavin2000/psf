import { getLocale, getTranslations } from "next-intl/server";
import { LiveImpact } from "@/components/event/live";
import { ButtonLink } from "@/components/ui/button";
import { File } from "@/components/ui/icons";
import { Card, Eyebrow, IconTile, Photo, StatTile } from "@/components/ui/primitives";
import { pick } from "@/content/types";
import { isDrawing } from "@/config/site";
import { getSite } from "@/lib/site";
import { getImpact } from "@/lib/content";
import { rupees } from "@/lib/format";
import { pageMeta, seoTitle } from "@/lib/meta";
import { real } from "@/lib/structured-data";

export async function generateMetadata() {
  const [locale, site] = await Promise.all([getLocale(), getSite()]);
  return pageMeta(locale, "/about", await seoTitle("about"), real(pick(site.aboutIntro, locale)) || pick(site.aboutTitle, locale), { image: site.teamPhoto });
}

export default async function AboutPage() {
  const [site, locale] = await Promise.all([getSite(), getLocale()]);
  const [t, c, impact] = await Promise.all([getTranslations("about"), getTranslations("common"), getImpact()]);
  const documents = site.documents.filter((d) => d.href && (site.has80G || !d.only80G));
  return (
    <>
      <section className="bg-white">
        <div className="wrap grid items-center gap-5 py-6 lg:grid-cols-2 lg:gap-14 lg:py-14">
          <div className="flex flex-col gap-3 lg:gap-4"><Eyebrow>{t("eyebrow")}</Eyebrow><h1 className="text-[30px] font-extrabold leading-tight tracking-tight lg:text-5xl">{pick(site.aboutTitle, locale)}</h1><p className="text-[15px] leading-relaxed text-soft lg:text-lg">{pick(site.aboutIntro, locale)}</p></div>
          <Photo src={site.teamPhoto} alt={isDrawing(site.teamPhoto) ? "" : t("teamPhoto")} priority className="aspect-[8/5] rounded-[20px] lg:aspect-4/3 lg:rounded-3xl" />
        </div>
      </section>
      {site.team.length > 0 && <section className="wrap flex flex-col gap-4 py-6 lg:gap-5 lg:py-14">
        <Eyebrow>{t("teamEyebrow")}</Eyebrow><h2 className="text-[22px] font-extrabold tracking-tight lg:text-[32px]">{t("teamTitle")}</h2>
        <div className="grid gap-3 lg:grid-cols-3 lg:gap-5">
          {site.team.map((p) => <Card key={p.name} className="flex items-center gap-4 p-4 lg:flex-col lg:items-start lg:p-6"><Photo src={p.photo} alt={p.name} label={c("photo")} sizes="96px" className="size-16 !w-16 shrink-0 rounded-full text-[11px] lg:size-24 lg:!w-24" /><div className="flex flex-col gap-1"><b className="text-[17px] font-extrabold lg:text-[19px]">{p.name}</b><span className="text-sm font-bold text-brand">{pick(p.role, locale)}</span><span className="text-sm leading-normal text-soft lg:text-[15px]">{pick(p.bio, locale)}</span></div></Card>)}
        </div>
      </section>}
      {impact.drives > 0 && <section className="bg-white">
        <div className="wrap flex flex-col gap-4 py-6 lg:gap-5 lg:py-12"><Eyebrow>{t("money")}</Eyebrow>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-5"><StatTile value={<LiveImpact of="raised" initial={impact.raised} />} label={t("mRaised")} /><StatTile value={rupees(impact.spent)} label={t("mSpent")} /><StatTile value={impact.drives} label={t("mDrives")} /><StatTile value={rupees(site.salariesPaid)} label={t("mSalaries")} /></div>
        </div>
      </section>}
      <section className="wrap flex flex-col gap-4 py-6 lg:gap-5 lg:py-14">
        {documents.length > 0 && <Eyebrow>{t("documents")}</Eyebrow>}
        <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
          {documents.map((d) => <Card key={d.title.en} className="flex items-center gap-3.5 p-4 lg:px-5 lg:py-4.5"><IconTile><File size={22} /></IconTile><span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{pick(d.title, locale)}</b><span className="text-[13px] text-mute">{["PDF", d.note].filter(Boolean).join(" · ")}</span></span><a href={d.href} target="_blank" rel="noopener" className="flex min-h-11 items-center text-sm font-bold text-brand">{t("view")}</a></Card>)}
        </div>
        <ButtonLink href="/donate" className="mt-2 lg:self-start">{t("cta")}</ButtonLink>
      </section>
    </>
  );
}
