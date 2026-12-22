import { getLocale, getTranslations } from "next-intl/server";
import { pick, type NgoEvent } from "@/content/types";
import { baseStats } from "@/lib/event-base";
import { clock, longDate, shortDate } from "@/lib/format";
import { WhatsAppShare } from "../ui/share";
import { BackLink } from "../ui/primitives";
import { DaysLeft } from "./days-left";
import { EventCover, facesOf } from "./event-card";
import { PeopleButton } from "./people-button";
import { WaysToHelp, type DriveView } from "./ways-to-help";

export async function UpcomingEvent({ event }: { event: NgoEvent }) {
  const [t, c, locale] = await Promise.all([getTranslations("event"), getTranslations("common"), getLocale()]);
  const title = pick(event.title, locale);
  const { startTime = "09:00", endTime = "13:00", venue = event.place } = event;
  const dateText = shortDate(event.date, locale);
  const dropOffBy = event.dropOffBy ? shortDate(event.dropOffBy, locale) : dateText;
  const drive: DriveView = {
    slug: event.slug, title, date: event.date, dateText, goal: event.goal ?? 0, place: event.place, venue, start: startTime, end: endTime, halfEnd: event.halfEndTime ?? endTime,
    when: t("when", { date: dateText, start: clock(startTime), end: clock(endTime), venue }),
    spots: event.volunteerSpots ?? 0, roles: event.roles ?? [], items: (event.items ?? []).map((i) => ({ key: i.key, name: pick(i.name, locale), needed: i.needed })),
    dropOffBy, pickupArea: event.pickupArea ?? "", itemsRule: t("itemsRule", { address: event.dropOffAddress ?? venue, date: dropOffBy, area: event.pickupArea ?? "" }), initial: baseStats(event),
  };
  return (
    <>
      <section className="bg-white">
        <div className="wrap grid items-center gap-x-12 pb-6 pt-2 lg:grid-cols-2 lg:pb-10 lg:pt-4">
          <BackLink href="/events">{t("all")}</BackLink>
          <EventCover event={event} priority className="aspect-[16/9] max-lg:-mx-4 max-lg:mb-4 max-lg:mt-1 max-lg:w-auto lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-4/3 lg:rounded-3xl" />
          <div className="flex flex-col gap-2.5 lg:gap-3.5 lg:self-start">
            <DaysLeft date={event.date} prefix={c("upcoming")} />
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight lg:text-5xl">{title}</h1>
            <span className="text-[15px] text-mute lg:text-base">{longDate(event.date, locale)} · {event.place} · {pick(event.audience, locale)}</span>
            <p className="text-base leading-[1.65] text-body lg:text-[17px]">{pick(event.story, locale)}</p>
            <PeopleButton slug={event.slug} title={`${title} · ${dateText}`} initial={drive.initial} faces={facesOf(event)} />
          </div>
        </div>
      </section>
      <section className="wrap flex flex-col gap-4 pb-8 pt-6 lg:gap-5 lg:pb-16 lg:pt-12">
        <h2 className="text-xl font-extrabold tracking-tight lg:text-3xl">{t("ways")}</h2>
        <WaysToHelp drive={drive} />
        <WhatsAppShare variant="secondary" className="lg:mt-2 lg:self-start" label={t("shareDrive")} text={t("shareText", { title })} path={`/${locale}/events/${event.slug}`} />
      </section>
    </>
  );
}
