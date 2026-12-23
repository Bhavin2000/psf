import { getLocale, getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { LoginButton } from "@/components/auth/login-button";
import { facesOf } from "@/components/event/event-card";
import { PeopleButton } from "@/components/event/people-button";
import { buttonClass } from "@/components/ui/button";
import { Check, ChevronRight } from "@/components/ui/icons";
import { Avatar, BackLink, Card, Eyebrow, Photo, Skeleton } from "@/components/ui/primitives";
import { WhatsAppShare } from "@/components/ui/share";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { getUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { getEvent, spentOn } from "@/lib/content";
import { donationNo, getDonationFor } from "@/lib/donations";
import { getEventStats } from "@/lib/event-stats";
import { initials, longDate, methodLabel, publicName, rupees, shortDate } from "@/lib/format";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("thanks"), getLocale()]);
  return { ...await pageMeta(locale, "/account", t("trackCta"), undefined, { noIndex: true }), referrer: "no-referrer" as const };
}

type Props = PageProps<"/[locale]/track/[id]">;

// The address is only known when someone opens it, and the header needs it. Without this line the page fails once built.
export const instant = false;
// Ids are private, so none are built ahead of time. One placeholder lets the page shell be prerendered.
export const generateStaticParams = () => [{ id: "placeholder" }];

export default function TrackPage(props: Props) {
  return <Suspense fallback={<div className="wrap flex flex-col gap-6 py-10"><Skeleton className="h-32" /><Skeleton className="h-96" /></div>}><Tracking {...props} /></Suspense>;
}

async function Tracking({ params, searchParams }: Props) {
  const [q, { id }] = await Promise.all([searchParams, params]);
  const token = typeof q.token === "string" ? q.token : undefined;
  const [user, t, th, c, locale] = await Promise.all([getUser(), getTranslations("track"), getTranslations("thanks"), getTranslations("common"), getLocale()]);
  const d = await getDonationFor(id, { userId: user?.id, token });
  if (!d || !d.paidAt)
    return <div className="wrap flex max-w-130 flex-col items-center gap-4 py-16 text-center"><h1 className="text-[28px] font-extrabold">{th("missing")}</h1><p className="text-soft">{th("missingBody")}</p>{!user && <LoginButton next={`/track/${id}`}>{(await getTranslations("nav"))("login")}</LoginButton>}</div>;

  const event = d.eventSlug ? await getEvent(d.eventSlug) : null;
  const stats = event && (await getEventStats(event));
  const drive = event ? pick(event.title, locale) : c("generalFund");
  const done = event?.status === "completed";
  const bills = done && !!event.billsSharedOn;
  const spent = event ? spentOn(event) : 0;
  const as = d.display === "anonymous" ? c("anonymous") : [publicName(d.donorName), d.city].filter(Boolean).join(", ");
  const receipt = `/api/donations/${d.id}/receipt${token ? `?token=${token}` : ""}`;

  const steps: { title: string; body: ReactNode; date?: string; done: boolean; more?: ReactNode }[] = [
    { title: t("s1"), body: t("s1Body"), date: shortDate(d.paidAt, locale), done: true },
    { title: t("s2"), body: event && stats ? t("s2Body", { drive, n: Math.max(0, stats.donors - 1) }) : t("s2General"), date: event ? shortDate(d.paidAt, locale) : undefined, done: !!event },
    { title: t("s3"), body: done ? pick(event.summary, locale) : event ? t("s3Todo", { date: longDate(event.date, locale) }) : t("s3General"), date: done ? shortDate(event.date, locale) : undefined, done },
    {
      title: t("s4"), body: bills ? t("s4Body", { spent: rupees(spent), carried: rupees(Math.max(0, stats!.raised - spent)) }) : t("s4Todo"), date: bills ? shortDate(event.billsSharedOn!, locale) : undefined, done: bills,
      more: bills && <><div className="mt-2 grid grid-cols-3 gap-2.5">{event.photos.slice(0, 3).map((p, i) => <Photo key={i} src={p} alt={`${event.coverAlt} ${i + 1}`} label={c("photo")} sizes="180px" className="aspect-square rounded-xl" />)}</div><Link href={`/events/${event.slug}`} className="flex min-h-10 items-center text-sm font-bold text-brand">{t("seeBills")} →</Link></>,
    },
  ];

  return (
    <>
      <section className="bg-white"><div className="wrap flex flex-col gap-2 pb-6 pt-2 lg:gap-2.5 lg:pb-8 lg:pt-4">
        <BackLink href="/account">{t("back")}</BackLink><Eyebrow>{t("eyebrow", { id: donationNo(d) })}</Eyebrow>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight lg:text-[40px]">{t("title", { amount: rupees(d.amountPaise / 100), drive })}</h1>
        <span className="text-[15px] text-mute lg:text-base">{t("given", { date: longDate(d.paidAt, locale), method: methodLabel(d.method) })}</span>
      </div></section>
      <section className="wrap grid items-start gap-5 pb-8 pt-5 lg:grid-cols-[1fr_380px] lg:gap-8 lg:pb-16 lg:pt-10">
        <Card className="min-w-0 px-4 pb-1.5 pt-4.5 lg:px-7 lg:pt-7">
          <ol>
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-3.5 pb-5.5">
                {i < 3 && <span aria-hidden="true" className={cn("absolute bottom-[-6px] left-[15px] top-[34px] w-0.5", steps[i + 1].done ? "bg-brand" : "bg-track")} />}
                <span aria-hidden="true" className={cn("relative flex size-8 shrink-0 items-center justify-center rounded-full", s.done ? "bg-brand text-white" : "border-2 border-field bg-white text-xs font-bold text-mute")}>{s.done ? <Check size={16} /> : i + 1}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1"><div className="flex justify-between gap-2"><b className={cn("text-[15px] font-extrabold", !s.done && "text-mute")}>{s.title}</b><span className="whitespace-nowrap text-xs text-mute">{s.date}</span></div><span className="text-sm leading-normal text-soft">{s.body}</span>{s.more}</div>
              </li>
            ))}
          </ol>
        </Card>
        <div className="flex min-w-0 flex-col gap-3.5 lg:sticky lg:top-6">
          {event && stats && (
            <PeopleButton slug={event.slug} title={drive} initial={stats} faces={facesOf(event)} className="w-full rounded-[18px] border border-line bg-white p-4 lg:px-5">
              <Avatar text={d.display === "anonymous" ? "?" : initials(d.donorName)} className="size-11 text-xs" />
              <span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{t("onList")}</b><span className="text-[13px] text-mute">{t("onListAs", { name: as, n: stats.donors })}</span></span><ChevronRight size={18} className="text-mute" />
            </PeopleButton>
          )}
          <a href={receipt} className={buttonClass({ variant: "secondary" })}>{t("receipt")}</a>
          {event && <WhatsAppShare label={t("share")} text={th("supported", { drive, audience: pick(event.audience, locale) })} path={`/${locale}/events/${event.slug}`} />}
        </div>
      </section>
    </>
  );
}
