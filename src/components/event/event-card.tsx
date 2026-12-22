import { ViewTransition } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { pick, type NgoEvent } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { spentOn } from "@/lib/content";
import { baseStats } from "@/lib/event-base";
import { longDate, shortDate } from "@/lib/format";
import { ButtonLink } from "../ui/button";
import { AvatarStack, Card, Photo, Pill } from "../ui/primitives";
import { DaysLeft } from "./days-left";
import { LiveMoney, LiveNeeds, LivePeopleCount, LiveRaisedOf, LiveRaisedSpent } from "./live";

export const facesOf = (e: NgoEvent) =>
  e.offline.people.donors.filter((p) => p.name).slice(0, 3).map((p) => p.name.split(" ").map((x) => x[0]).join("").slice(0, 2));

const cardClass = "flex flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-[0_8px_24px_rgb(20_24_21/0.08)]";

/** The photo grows into the event page's main photo. */
export const EventCover = ({ event, className, sizes, priority }: { event: NgoEvent; className?: string; sizes?: string; priority?: boolean }) => (
  <ViewTransition name={`event-${event.slug}`} share="morph" default="none">
    <Photo src={event.cover} alt={event.coverAlt} className={className} sizes={sizes} priority={priority} />
  </ViewTransition>
);

export async function CompletedCard({ event }: { event: NgoEvent }) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]);
  const live = { slug: event.slug, initial: baseStats(event) };
  return (
    <Link prefetch href={`/events/${event.slug}`} className={`${cardClass} h-full`}>
      <EventCover event={event} className="aspect-video" sizes="(width >= 64rem) 380px, 100vw" />
      <div className="flex flex-1 flex-col gap-2.5 p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2"><h3 className="text-lg font-extrabold">{pick(event.title, locale)}</h3><Pill>{t("completed")}</Pill></div>
        <span className="text-[13px] text-mute">{longDate(event.date, locale)} · {event.place}</span>
        <span className="text-[15px] leading-normal text-soft">{pick(event.summary, locale)}</span>
        <span className="flex items-center gap-2 text-sm"><AvatarStack people={facesOf(event)} className="size-6 text-[9px]" /><LivePeopleCount {...live} /></span>
        <div className="mt-auto rounded-xl bg-canvas px-3.5 py-3"><LiveRaisedSpent {...live} spent={spentOn(event)} /></div>
      </div>
    </Link>
  );
}

/** Smaller card for "Latest drive" on the home page. */
export async function LatestCard({ event }: { event: NgoEvent }) {
  const locale = await getLocale();
  const live = { slug: event.slug, initial: baseStats(event) };
  return (
    <Link prefetch href={`/events/${event.slug}`} className={cardClass}>
      <EventCover event={event} className="aspect-video" sizes="(width >= 64rem) 440px, 100vw" />
      <div className="flex flex-col gap-2 p-4 lg:p-5">
        <h3 className="text-xl font-extrabold">{pick(event.title, locale)}</h3>
        <span className="text-[15px] leading-normal text-soft">{pick(event.summary, locale)}</span>
        <div className="mt-1 rounded-xl bg-canvas px-3.5 py-3"><LiveRaisedSpent {...live} spent={spentOn(event)} /></div>
        <span className="text-sm text-mute"><LivePeopleCount {...live} /></span>
      </div>
    </Link>
  );
}

export async function UpcomingCard({ event }: { event: NgoEvent }) {
  const [t, locale] = await Promise.all([getTranslations("events"), getLocale()]);
  const live = { slug: event.slug, initial: baseStats(event) };
  return (
    <Card className="overflow-hidden border-2 border-brand lg:grid lg:grid-cols-2">
      <EventCover event={event} className="hidden h-full min-h-60 lg:flex" sizes="360px" />
      <div className="flex flex-col gap-3 p-4.5 lg:gap-3.5 lg:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1"><h3 className="text-xl font-extrabold lg:text-2xl">{pick(event.title, locale)}</h3><span className="text-sm text-mute">{longDate(event.date, locale)} · {event.place}</span></div>
          <DaysLeft date={event.date} />
        </div>
        <p className="text-[15px] leading-normal text-soft">{pick(event.summary, locale)}</p>
        {event.goal && <LiveMoney {...live} goal={event.goal} />}
        <LiveNeeds {...live} goal={event.goal ?? 0} hasItems={!!event.items?.length} spots={event.volunteerSpots ?? 0} />
        <ButtonLink prefetch href={`/events/${event.slug}`} className="lg:self-start">{t("seeHow")}</ButtonLink>
      </div>
    </Card>
  );
}

/** Green "Next drive" box that closes every completed event and story. */
export async function NextDriveCard({ event, title, cta }: { event: NgoEvent; title?: string; cta?: string }) {
  const [t, e, locale] = await Promise.all([getTranslations("event"), getTranslations("events"), getLocale()]);
  return (
    <div className="flex flex-col gap-2.5 rounded-[20px] bg-brand p-5 text-white lg:p-6">
      {!title && <span className="eyebrow text-brand-mist">{t("nextDrive")}</span>}
      <b className="text-lg font-extrabold">{title ?? `${pick(event.title, locale)} · ${shortDate(event.date, locale)}`}</b>
      <span className="text-sm text-brand-pale">{title && `${pick(event.title, locale)} · `}{event.goal && <LiveRaisedOf slug={event.slug} initial={baseStats(event)} goal={event.goal} />}</span>
      <ButtonLink prefetch href={`/events/${event.slug}`} variant="inverse" className="mt-1 w-full">{cta ?? e("seeHow")}</ButtonLink>
    </div>
  );
}
