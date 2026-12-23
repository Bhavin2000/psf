import { getLocale, getTranslations } from "next-intl/server";
import { LoginButton } from "@/components/auth/login-button";
import { LatestCard, UpcomingCard } from "@/components/event/event-card";
import { LiveImpact } from "@/components/event/live";
import { ButtonLink } from "@/components/ui/button";
import { Card, CheckLine, Eyebrow, Photo, StatTile } from "@/components/ui/primitives";
import { gifts, isDrawing } from "@/config/site";
import { getSite } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import { getCompletedEvents, getFeaturedEvent, getImpact } from "@/lib/content";
import { rupees } from "@/lib/format";
import { JsonLd } from "@/components/json-ld";
import { pageMeta, seoTitle } from "@/lib/meta";
import { ngo, website } from "@/lib/structured-data";

export async function generateMetadata() {
  const site = await getSite();
  const [t, locale] = await Promise.all([getTranslations("meta"), getLocale()]);
  const title = `${site.name} · ${await seoTitle("home")}`;
  return { ...await pageMeta(locale, "", title, `${t("tagline")}. ${t("description")}`, { image: site.heroPhoto }), title: { absolute: title } };
}

export default async function HomePage() {
  const site = await getSite();
  const [t, nav, g, next, [latest], impact] = await Promise.all([getTranslations("home"), getTranslations("nav"), getTranslations("gifts"), getFeaturedEvent(), getCompletedEvents(), getImpact()]);
  const drive = next ? `&drive=${next.slug}` : "";
  return (
    <>
      <JsonLd data={[ngo(site), website(site)]} />
      <section className="bg-white">
        <div className="wrap grid items-center gap-5 py-7 lg:grid-cols-2 lg:gap-14 lg:py-16">
          <div className="flex flex-col gap-3.5 lg:gap-5">
            <Eyebrow>{site.regNo ? nav(site.has80G ? "registered80" : "registered") : await seoTitle("home")}</Eyebrow>
            <h1 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[56px]">{t("title")}</h1>
            <p className="max-w-160 text-base leading-relaxed text-soft lg:text-lg">{t("intro", { name: site.name })}</p>
            <div className="grid grid-cols-2 gap-2.5 lg:flex lg:gap-3"><ButtonLink href="/donate" size="lg">{t("donateNow")}</ButtonLink><ButtonLink href="/events" size="lg" variant="secondary">{t("seeEvents")}</ButtonLink></div>
            <div className="hidden flex-wrap gap-5 text-sm text-soft lg:mt-2 lg:flex"><CheckLine>{t("bills")}</CheckLine><CheckLine>{t("track")}</CheckLine></div>
          </div>
          <Photo src={site.heroPhoto} alt={isDrawing(site.heroPhoto) ? "" : t("heroPhoto")} priority className="aspect-[8/5] rounded-[20px] lg:aspect-4/3 lg:rounded-3xl" />
        </div>
      </section>

      {impact.drives > 0 && <section className="wrap grid grid-cols-3 gap-2.5 pt-5 lg:grid-cols-4 lg:gap-5 lg:pt-8">
        <StatTile value={impact.drives} label={t("drivesDone")} />
        <StatTile value={impact.people.toLocaleString("en-IN")} label={t("peopleHelped")} />
        <StatTile value={<LiveImpact of="raised" short initial={impact.raised} />} label={t("raisedShown")} />
        <StatTile value={<LiveImpact of="volunteers" initial={impact.volunteers} />} label={t("volunteersSoFar")} className="border border-line bg-white max-lg:hidden" />
      </section>}

      <section className={`wrap grid items-start gap-8 py-8 lg:gap-6 lg:py-10 ${latest ? "lg:grid-cols-[3fr_2fr]" : ""}`}>
        {next && <div className="flex min-w-0 flex-col gap-3.5"><Eyebrow>{t("upNext")}</Eyebrow><UpcomingCard event={next} /></div>}
        {!next && (
          <Card className="flex flex-col gap-3 p-5 lg:p-8">
            <Eyebrow>{t("upNext")}</Eyebrow><b className="text-xl font-extrabold leading-tight lg:text-[26px]">{t("startTitle")}</b><span className="text-[15px] leading-normal text-soft lg:text-base">{t("startBody")}</span>
            <div className="mt-1 flex flex-wrap gap-2.5"><ButtonLink href="/donate">{t("donateNow")}</ButtonLink><ButtonLink href="/volunteer" variant="secondary">{t("startCta")}</ButtonLink></div>
          </Card>
        )}
        {latest && (
          <div className="flex min-w-0 flex-col gap-3.5">
            <div className="flex items-center justify-between"><Eyebrow>{t("latest")}</Eyebrow><Link href="/events" className="text-sm font-bold text-brand">{t("allEvents")}</Link></div>
            <LatestCard event={latest} />
          </div>
        )}
      </section>

      <section className="bg-white">
        <div className="wrap flex flex-col gap-4 py-8 lg:gap-4.5 lg:py-14">
          <Eyebrow>{t("giftEyebrow")}</Eyebrow>
          <h2 className="text-2xl font-extrabold leading-tight tracking-tight lg:text-[32px]">{t("giftTitle")}</h2>
          <div className="grid gap-3 lg:grid-cols-3 lg:gap-5">
            {gifts.map((x) => (
              <Link key={x.key} href={`/donate?amount=${x.amount}${drive}`} className="flex items-center gap-4 rounded-[18px] bg-canvas px-4 py-3.5 transition-shadow hover:shadow-md lg:flex-col lg:items-start lg:gap-2.5 lg:border lg:border-line lg:bg-white lg:p-6">
                <b className="w-20 shrink-0 text-xl font-extrabold text-brand lg:w-auto lg:text-3xl">{rupees(x.amount)}</b>
                <span className="text-[15px] leading-snug lg:text-base">{g(x.key)}</span>
                <span className="mt-auto hidden text-sm font-bold text-brand lg:inline">{t("giveThis")} →</span>
              </Link>
            ))}
          </div>
          <span className="text-[13px] text-mute">{t("pooled")}</span>
        </div>
      </section>

      <section className="wrap grid gap-6 py-6 lg:grid-cols-2 lg:py-14">
        <Link href="/celebrate" className="flex flex-col gap-2.5 rounded-[22px] border border-cream-line bg-cream p-5 lg:gap-3 lg:p-8">
          <Eyebrow className="text-warm-ink">{(await getTranslations("footer"))("celebrate")}</Eyebrow>
          <b className="text-xl font-extrabold leading-tight lg:text-[26px]">{t("celebrateTitle")}</b>
          <span className="text-[15px] leading-normal text-soft lg:text-base">{t("celebrateBody")}</span>
          <span className="mt-auto text-[15px] font-extrabold text-brand">{t("celebrateCta")} →</span>
        </Link>
        <Card className="px-4.5 pb-4 pt-4 lg:px-7 lg:pb-5">
          <Eyebrow>{t("trustTitle")}</Eyebrow>
          <div className="mt-1.5">
            {[...(site.regNo ? [t("trust1", { no: site.regNo })] : []), t(site.has80G ? "trust2" : "trust2b"), t("trust3"), t("trust4")].map((x) => <CheckLine key={x} className="border-b border-hair py-3.5 text-[15px] lg:text-base">{x}</CheckLine>)}
          </div>
          {(site.team.length > 0 || site.documents.some((d) => d.href)) && <Link href="/about" className="mt-2 flex min-h-11 items-center text-[15px] font-bold text-brand">{t("team")} →</Link>}
        </Card>
      </section>

      <section className="wrap pb-8 lg:pb-16">
        <div className="flex flex-col gap-4 rounded-3xl bg-brand p-6 text-white lg:flex-row lg:items-center lg:gap-8 lg:px-12 lg:py-10">
          <div className="flex flex-1 flex-col gap-2"><b className="text-[22px] font-extrabold lg:text-[28px]">{t("loginTitle")}</b><span className="text-[15px] text-brand-pale lg:text-base">{t("loginBody")}</span></div>
          <LoginButton variant="inverse" size="lg">{nav("login")}</LoginButton>
        </div>
      </section>
    </>
  );
}
