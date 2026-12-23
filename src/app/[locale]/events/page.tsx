import { getLocale, getTranslations } from "next-intl/server";
import { CompletedCard, UpcomingCard } from "@/components/event/event-card";
import { PollCard } from "@/components/event/poll-card";
import { ChevronRight, Gift } from "@/components/ui/icons";
import { H2, IconTile, PageHero } from "@/components/ui/primitives";
import { ShowMore } from "@/components/ui/show-more";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { getActivePoll, getCompletedEvents, getUpcomingEvents } from "@/lib/content";
import { shortDate } from "@/lib/format";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("events"), getLocale()]);
  return pageMeta(locale, "/events", await seoTitle("events"), t("intro"));
}

const Count = ({ n }: { n: number }) => <span className="font-semibold text-mute">· {n}</span>;

export default async function EventsPage() {
  const [t, c, locale, upcoming, completed, poll] = await Promise.all([getTranslations("events"), getTranslations("common"), getLocale(), getUpcomingEvents(), getCompletedEvents(), getActivePoll()]);
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="wrap flex flex-col gap-4 pb-6 pt-6 lg:pt-10">
        <H2>{c("upcoming")} <Count n={upcoming.length} /></H2>
        {upcoming.length ? upcoming.map((e) => <UpcomingCard key={e.slug} event={e} />) : <p className="text-mute">{t("noUpcoming")}</p>}
      </section>
      {/* On phones the poll comes before past drives, on desktop it sits beside them. */}
      <section className="wrap grid items-start gap-7 pb-8 lg:grid-cols-[1fr_380px] lg:gap-8 lg:pb-16 lg:pt-2">
        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:order-2">
          {poll && (
            <>
              <H2>{t("poll")}</H2>
              <PollCard id={poll.id} question={pick(poll.question, locale)} closes={shortDate(poll.closesOn, locale)} options={poll.options.map((o) => ({ key: o.key, label: pick(o.label, locale), votes: o.offlineVotes }))} />
            </>
          )}
          <Link href="/celebrate" className="flex items-center gap-3.5 rounded-[18px] border border-cream-line bg-cream p-4 lg:p-5">
            <IconTile className="bg-warm text-warm-ink"><Gift size={22} /></IconTile>
            <span className="flex flex-1 flex-col gap-1"><b className="text-base font-extrabold leading-tight">{t("celebrateTitle")}</b><span className="text-sm text-mute">{t("celebrateBody")}</span></span>
            <ChevronRight size={18} className="shrink-0 text-mute" />
          </Link>
        </aside>
        <div className="flex min-w-0 flex-col gap-4">
          {completed.length > 0 && <H2>{c("completed")} <Count n={completed.length} /></H2>}
          <ShowMore first={4} label={t("older")} className="grid gap-4 lg:grid-cols-2 lg:gap-5">{completed.map((e) => <CompletedCard key={e.slug} event={e} />)}</ShowMore>
        </div>
      </section>
    </>
  );
}
