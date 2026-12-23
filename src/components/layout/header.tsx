import { getLocale, getTranslations } from "next-intl/server";
import { getSite } from "@/lib/site";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { getFeaturedEvent } from "@/lib/content";
import { baseStats } from "@/lib/event-base";
import { shortDate } from "@/lib/format";
import { ButtonLink } from "../ui/button";
import { Heart } from "../ui/icons";
import { AccountButton } from "./account-button";
import { Announcement } from "./announcement";
import { LanguageButton } from "./language-button";
import { NavLinks } from "./nav-links";

const CustomAnnouncement = ({ text, href }: { text: string; href: string }) => {
  const style = "flex min-h-9 items-center justify-center bg-night px-3 py-1.5 text-center text-xs font-semibold text-white lg:min-h-10 lg:text-[13px]";
  if (href.startsWith("/")) return <Link href={href} className={style}>{text}</Link>;
  return href ? <a href={href} className={style}>{text}</a> : <p className={style}>{text}</p>;
};

export async function Header() {
  const site = await getSite();
  const [t, locale, next, meta] = await Promise.all([getTranslations("nav"), getLocale(), getFeaturedEvent(), getTranslations("meta")]);
  const tagline = meta("tagline");
  return (
    <header className="bg-white shadow-[0_1px_0_var(--color-line)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-3 focus:font-bold">{t("skip")}</a>
      {pick(site.announcement, locale) ? <CustomAnnouncement text={pick(site.announcement, locale)} href={site.announcementLink} /> : next?.goal ? <Announcement slug={next.slug} title={pick(next.title, locale)} date={shortDate(next.date, locale)} goal={next.goal} spots={next.volunteerSpots ?? 0} initial={baseStats(next)} /> : null}
      <div className="wrap flex h-16 items-center gap-1.5 max-lg:px-3 lg:h-21 lg:gap-6">
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-2.5 lg:mr-0 lg:gap-3">
          <span className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-white lg:size-11.5 lg:rounded-[14px] lg:text-[17px]">{site.initials}</span>
          <span className="flex min-w-0 flex-col gap-px">
            <b className="truncate text-[15px] font-extrabold lg:text-[19px]">{site.name}</b>
            <span className="truncate text-[11px] text-mute lg:hidden">{site.regNo ? t(site.has80G ? "registeredShort80" : "registeredShort") : tagline}</span>
            <span className="hidden truncate text-xs text-mute lg:inline">{site.regNo ? t(site.has80G ? "registered80" : "registered") : tagline}</span>
          </span>
        </Link>
        <NavLinks className="hidden flex-1 justify-center gap-0.5 lg:flex" />
        <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
          <LanguageButton />
          <AccountButton />
          <ButtonLink href="/donate" size="sm" className="min-h-11 lg:min-h-12 lg:px-6 lg:text-[15px]"><Heart size={16} />{t("donate")}</ButtonLink>
        </div>
      </div>
      <NavLinks className="flex gap-0.5 overflow-x-auto px-2 pb-2.5 [scrollbar-width:none] lg:hidden" compact />
    </header>
  );
}
