import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginButton } from "@/components/auth/login-button";
import { ConfirmWatcher } from "@/components/donate/confirm-watcher";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Card, H2, Pill, Row, Skeleton, SuccessMark } from "@/components/ui/primitives";
import { WhatsAppShare } from "@/components/ui/share";
import { config } from "@/config/site";
import { getSite } from "@/lib/site";
import { pick } from "@/content/types";
import { getUser } from "@/lib/auth";
import { getEvent } from "@/lib/content";
import { donationNo, getDonationFor } from "@/lib/donations";
import { getEventStats } from "@/lib/event-stats";
import { longDate, methodLabel, rupees } from "@/lib/format";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("donate"), getLocale()]);
  return pageMeta(locale, "/thank-you", t("eyebrow"), undefined, { noIndex: true });
}

export default function ThankYouPage({ searchParams }: PageProps<"/[locale]/thank-you">) {
  return (
    <section className="wrap max-w-[1100px] py-8 lg:py-14">
      <Suspense fallback={<div className="grid gap-8 lg:grid-cols-2"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>}><Result searchParams={searchParams} /></Suspense>
    </section>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/[locale]/thank-you">, "searchParams">) {
  const site = await getSite();
  const [q, t, c, locale, user] = await Promise.all([searchParams, getTranslations("thanks"), getTranslations("common"), getLocale(), getUser()]);
  const id = typeof q.d === "string" ? q.d : "";
  const token = typeof q.token === "string" ? q.token : "";
  const d = await getDonationFor(id, { userId: user?.id, token });

  const message = (title: string, body?: string, action?: React.ReactNode) => (
    <div className="mx-auto flex max-w-130 flex-col items-center gap-4 py-10 text-center" role="status"><h1 className="text-[28px] font-extrabold leading-tight lg:text-4xl">{title}</h1>{body && <p className="text-soft">{body}</p>}{action}</div>
  );
  if (!d) return message(t("missing"), t("missingBody"), <ButtonLink href="/">{t("home")}</ButtonLink>);
  if (d.status === "created") return <>{message(t("confirming"), t("confirmingBody"))}<ConfirmWatcher /></>;
  if (d.status !== "paid") return message(t("failed"), (await getTranslations("errors"))("paymentFailed"), <ButtonLink href={`/donate?amount=${d.amountPaise / 100}&drive=${d.eventSlug ?? "general"}`}>{t("tryAgain")}</ButtonLink>);

  const event = d.eventSlug ? await getEvent(d.eventSlug) : null;
  const drive = event ? pick(event.title, locale) : c("generalFund");
  const amount = rupees(d.amountPaise / 100);
  const stats = event && (await getEventStats(event));
  const supported = event ? t("supported", { drive, audience: pick(event.audience, locale) }) : t("supportedGeneral", { name: site.name });
  const mine = !!user && d.userId === user.id;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4 lg:gap-4.5">
        <div className="flex flex-col gap-3 max-lg:items-center max-lg:text-center lg:gap-4.5">
          <SuccessMark />
          <h1 className="text-[30px] font-extrabold leading-tight tracking-tight lg:text-[46px]">{t("title", { name: d.donorName.split(" ")[0] })}</h1>
          <p className="max-w-160 text-base leading-normal text-soft lg:text-lg">{t("body", { amount, drive })}</p>
          {d.isTest && <Pill tone="warm" className="whitespace-normal">{t("test")}</Pill>}
        </div>
        <Card className="px-4.5 py-1.5 lg:px-5.5">
          {[[t("amount"), amount], [t("drive"), drive], [t("date"), d.paidAt && longDate(d.paidAt, locale)], [t("paidBy"), methodLabel(d.method)], [t("id"), donationNo(d)]].map(([k, x]) => <Row key={String(k)} label={<span className="text-mute">{k}</span>} className="text-sm"><b>{x}</b></Row>)}
        </Card>
        <Card className="flex flex-col gap-3 p-4.5 lg:flex-row lg:items-center lg:gap-4 lg:p-5.5">
          <span className="flex flex-1 flex-col gap-1"><b className="font-extrabold">{t("follow")}</b><span className="text-sm leading-normal text-soft">{mine ? null : t("followBody")}</span></span>
          {mine ? <ButtonLink href={`/track/${d.id}`}>{t("trackCta")}</ButtonLink> : <LoginButton next={`/track/${d.id}?token=${token}`}>{t("followCta")}</LoginButton>}
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <H2>{t("invite")}</H2>
        <div className="flex flex-col justify-between gap-4 rounded-[22px] bg-brand p-5.5 text-white lg:aspect-square lg:p-8">
          <div className="flex items-center gap-2.5"><span className="flex size-8.5 items-center justify-center rounded-[10px] bg-white text-[13px] font-extrabold text-brand">{site.initials}</span><span className="text-[15px] font-bold text-brand-pale">{site.name}</span></div>
          <b className="text-[22px] font-extrabold leading-tight lg:text-[34px]">{supported}</b>
          <div className="flex flex-col gap-1">{event?.goal && stats && <span className="text-brand-pale">{t("joinMe", { raised: rupees(stats.raised), goal: rupees(event.goal) })}</span>}<span className="text-[15px] font-bold">{config.url.replace(/^https?:\/\//, "")}</span></div>
        </div>
        <div className="grid gap-2.5 lg:grid-cols-2">
          <WhatsAppShare text={supported} path={event ? `/${locale}/events/${event.slug}` : `/${locale}`} />
          {event && <a href={`/api/share/${event.slug}`} download className={buttonClass({ variant: "secondary" })}>{t("download")}</a>}
        </div>
      </div>
    </div>
  );
}
