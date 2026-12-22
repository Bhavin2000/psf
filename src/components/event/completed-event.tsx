import { getLocale, getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { pick, type NgoEvent } from "@/content/types";
import { getFeaturedEvent, spentOn } from "@/lib/content";
import { baseStats } from "@/lib/event-base";
import { longDate, rupees } from "@/lib/format";
import { WhatsAppShare } from "../ui/share";
import { BackLink, Card, H2, Photo, Pill, Row, StatTile } from "../ui/primitives";
import { facesOf, NextDriveCard } from "./event-card";
import { Gallery } from "./gallery";
import { LiveCarried, LiveRaisedSpent } from "./live";
import { PeopleButton } from "./people-button";

export async function CompletedEvent({ event }: { event: NgoEvent }) {
  const [t, c, locale, next] = await Promise.all([getTranslations("event"), getTranslations("common"), getLocale(), getFeaturedEvent()]);
  const title = pick(event.title, locale);
  const spent = spentOn(event);
  const live = { slug: event.slug, initial: baseStats(event) };
  return (
    <>
      <section className="bg-white">
        <div className="wrap flex flex-col gap-3 pb-5 pt-2 lg:pb-8 lg:pt-4">
          <BackLink href="/events">{t("all")}</BackLink>
          <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-2.5"><Pill>{c("completed")}</Pill><h1 className="text-[28px] font-extrabold leading-tight tracking-tight lg:text-[44px]">{title}</h1><span className="text-[15px] text-mute lg:text-base">{longDate(event.date, locale)} · {event.place} · {c("volunteers", { n: event.offline.volunteers })}</span></div>
            <WhatsAppShare variant="secondary" className="shrink-0 max-lg:hidden" text={t("shareDone", { title })} path={`/${locale}/events/${event.slug}`} />
          </div>
        </div>
      </section>
      <section className="wrap grid items-start gap-6 pb-8 lg:grid-cols-[1fr_400px] lg:gap-10 lg:pb-16 lg:pt-8">
        <div className="flex min-w-0 flex-col gap-6">
          <ViewTransition name={`event-${event.slug}`} share="morph" default="none"><div><Gallery photos={event.photos.length ? event.photos : [event.cover]} alt={event.coverAlt} /></div></ViewTransition>
          <div className="flex flex-col gap-3"><H2>{t("story")}</H2><p className="max-w-170 text-base leading-[1.7] text-body lg:text-[17px]">{pick(event.story, locale)}</p></div>
          {event.bills.length > 0 && (
            <div className="flex flex-col gap-3">
              <H2>{t("bills")}</H2>
              <div className="grid grid-cols-3 gap-2 lg:grid-cols-5 lg:gap-3">
                {event.bills.map((b, i) => {
                  const photo = <Photo src={b} alt={t("bill", { n: i + 1 })} sizes="160px" className="aspect-3/4 rounded-[10px] !bg-hair" />;
                  return b ? <a key={i} href={b} target="_blank" rel="noopener">{photo}</a> : <div key={i}>{photo}</div>;
                })}
              </div>
              <span className="text-[13px] text-mute">{t("blurred")}</span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6">
          <Card className="flex flex-col gap-3.5 p-4.5 lg:p-6">
            {event.highlights && <div className="grid grid-cols-2 gap-2.5">{event.highlights.map((h) => <StatTile key={h.label.en} value={pick(h.value, locale)} label={pick(h.label, locale)} className="bg-canvas" />)}</div>}
            <PeopleButton {...live} title={`${title} · ${longDate(event.date, locale)}`} faces={facesOf(event)} />
          </Card>
          <Card className="flex flex-col gap-2.5 p-4.5 lg:p-6">
            <h2 className="text-lg font-extrabold">{t("money")}</h2>
            <LiveRaisedSpent big {...live} spent={spent} />
            <div>
              {event.expenses.map((x) => <Row key={x.label.en} label={pick(x.label, locale)}>{rupees(x.amount)}</Row>)}
              <Row label={<b>{t("totalSpent")}</b>}><b>{rupees(spent)}</b></Row>
              <LiveCarried {...live} spent={spent} />
            </div>
          </Card>
          <WhatsAppShare variant="secondary" className="lg:hidden" text={t("shareDone", { title })} path={`/${locale}/events/${event.slug}`} />
          {next && <NextDriveCard event={next} />}
        </div>
      </section>
    </>
  );
}
