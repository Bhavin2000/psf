import { desc, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AccountSettings } from "@/components/account/settings";
import { LoginButton } from "@/components/auth/login-button";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Box, Download, Gift, UserCheck } from "@/components/ui/icons";
import { Card, H2, IconTile, Pill, Skeleton } from "@/components/ui/primitives";
import { getSite } from "@/lib/site";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { getUser, type SessionUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { getEvents } from "@/lib/content";
import { getDb } from "@/lib/db";
import { celebrationRequests, itemPledges, volunteerSignups } from "@/lib/db/schema";
import { listDonations } from "@/lib/donations";
import { clock, financialYear, longDate, methodLabel, monthYear, publicName, rupees, shortDate } from "@/lib/format";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("account"), getLocale()]);
  return pageMeta(locale, "/account", t("title"), undefined, { noIndex: true });
}

export default function AccountPage() {
  return (
    <section className="wrap py-6 lg:pb-16 lg:pt-10">
      <Suspense fallback={<div className="grid gap-8 lg:grid-cols-[340px_1fr]"><Skeleton className="h-80" /><Skeleton className="h-96" /></div>}><Gate /></Suspense>
    </section>
  );
}

async function Gate() {
  const user = await getUser();
  if (user) return <Account user={user} />;
  const [t, nav] = await Promise.all([getTranslations("account"), getTranslations("nav")]);
  return (
    <div className="mx-auto flex max-w-120 flex-col items-center gap-3.5 py-12 text-center">
      <h1 className="text-[28px] font-extrabold tracking-tight lg:text-4xl">{t("loginTitle")}</h1><p className="text-soft">{t("loginBody")}</p>
      <LoginButton size="lg">{nav("login")}</LoginButton>
    </div>
  );
}

async function Account({ user }: { user: SessionUser }) {
  const site = await getSite();
  const db = await getDb();
  const [t, c, r, cel, locale, events, donations, pledges, signups, requests] = await Promise.all([
    getTranslations("account"), getTranslations("common"), getTranslations("roles"), getTranslations("celebrate"), getLocale(), getEvents(), listDonations(user.id),
    db.select().from(itemPledges).where(eq(itemPledges.userId, user.id)).orderBy(desc(itemPledges.createdAt)),
    db.select().from(volunteerSignups).where(eq(volunteerSignups.userId, user.id)).orderBy(desc(volunteerSignups.createdAt)),
    db.select().from(celebrationRequests).where(eq(celebrationRequests.userId, user.id)).orderBy(desc(celebrationRequests.createdAt)),
  ]);
  const bySlug = new Map(events.map((e) => [e.slug, e]));
  const total = donations.reduce((a, d) => a + d.amountPaise, 0) / 100;
  const drives = new Set(donations.map((d) => d.eventSlug).filter(Boolean)).size;
  const years = [...new Set(donations.map((d) => financialYear(d.paidAt!)))];
  const groups = [...Map.groupBy(pledges, (p) => p.groupId).values()];
  const name = user.name || user.email.split("@")[0];
  const row = "flex items-center gap-3.5 p-4 lg:px-5.5 lg:py-4.5";

  return (
    // Phones: greeting, total, donations, settings. Desktop: greeting, total and settings on the left.
    <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr] lg:gap-x-8 lg:gap-y-4">
      <div className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-4">
        <div className="flex flex-col gap-1 lg:rounded-[18px] lg:border lg:border-line lg:bg-white lg:p-6"><h1 className="text-[28px] font-extrabold tracking-tight lg:text-[32px]">{t("hi", { name: name.split(" ")[0] })}</h1><span className="break-all text-sm text-mute">{user.email}</span><span className="text-[13px] text-mute">{t("since", { date: monthYear(user.createdAt, locale) })}</span></div>
        <div className="flex flex-col gap-3.5 rounded-[20px] bg-brand p-5 text-white lg:p-6">
          <div className="flex flex-col gap-0.5"><span className="text-[13px] text-brand-mist">{t("total")}</span><b className="text-4xl font-extrabold tracking-tight">{rupees(total)}</b></div>
          <div className="flex gap-5 text-sm text-brand-pale"><span><b className="text-white">{donations.length}</b> {t("donations", { n: donations.length })}</span><span><b className="text-white">{drives}</b> {t("drives", { n: drives })}</span></div>
          {years.map((fy) => <a key={fy} href={`/api/me/receipts?fy=${fy}`} className={buttonClass({ variant: "inverse", size: "sm", className: "min-h-11.5" })}><Download size={18} />{t(site.has80G ? "receipts80" : "receipts", { fy })}</a>)}
        </div>
        <div className="max-lg:order-last"><AccountSettings me={{ name: user.name, city: user.city ?? "", phone: user.phone ?? "", display: user.display ?? "name", publicAs: [publicName(name), user.city].filter(Boolean).join(", ") }} /></div>
      </div>

      <div className="flex min-w-0 flex-col gap-3.5">
        <H2 className="lg:text-2xl">{t("yours")}</H2>
        {!donations.length && <Card className="flex flex-col items-start gap-3 p-5 lg:p-6"><b className="font-extrabold">{t("none")}</b><span className="text-sm text-soft">{t("noneBody")}</span><ButtonLink href="/donate" size="sm">{(await getTranslations("nav"))("donate")}</ButtonLink></Card>}
        {donations.map((d) => {
          const e = d.eventSlug ? bySlug.get(d.eventSlug) : undefined;
          const step = !e ? 1 : e.billsSharedOn ? 4 : e.status === "completed" ? 3 : 2;
          return (
            <Card key={d.id} className="grid gap-x-6 gap-y-3 p-4.5 lg:grid-cols-[1fr_190px_220px] lg:items-center lg:px-6 lg:py-5.5">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between gap-3"><b className="text-[17px] font-extrabold">{e ? pick(e.title, locale) : c("generalFund")}</b><b className="text-[17px] font-extrabold lg:hidden">{rupees(d.amountPaise / 100)}</b></div>
                <span className="text-[13px] text-mute">{longDate(d.paidAt!, locale)} · {methodLabel(d.method)}</span>
                <span className="text-sm text-soft">{!e ? t("generalBody") : step === 4 ? t("doneBody", { audience: pick(e.audience, locale) }) : t("waitingBody", { date: shortDate(e.date, locale) })}</span>
              </div>
              <div className="flex flex-col gap-2">
                <Pill tone={step === 4 || !e ? "green" : "warm"}>{t(!e ? "received" : step === 4 ? "done" : "waiting")}</Pill>
                <div aria-hidden="true" className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1.25 flex-1 rounded-full", i <= step ? "bg-brand" : "bg-[#dad5ca]")} />)}</div>
              </div>
              <div className="flex flex-col gap-2 lg:items-end">
                <b className="hidden text-xl font-extrabold lg:block">{rupees(d.amountPaise / 100)}</b>
                <div className="grid grid-cols-2 gap-2"><ButtonLink size="sm" href={`/track/${d.id}`}>{t("track")}</ButtonLink><a href={`/api/donations/${d.id}/receipt`} className={buttonClass({ variant: "secondary", size: "sm" })}>{t("receipt")}</a></div>
              </div>
            </Card>
          );
        })}

        <H2 className="mt-3 lg:text-2xl">{t("items")}</H2>
        {!groups.length && !signups.length && <p className="text-sm text-soft">{t("itemsNone")}</p>}
        {groups.map((g) => {
          const e = bySlug.get(g[0].eventSlug);
          const waiting = g[0].status === "pledged";
          return (
            <Link key={g[0].groupId} href={`/events/${g[0].eventSlug}`} className="rounded-[18px] border border-line bg-white">
              <span className={row}><IconTile><Box size={22} /></IconTile>
                <span className="flex flex-1 flex-col gap-0.5"><b>{g.map((p) => `${p.qty} ${pick(e?.items?.find((i) => i.key === p.itemKey)?.name ?? { en: p.itemKey }, locale)}`).join(", ")}</b><span className="text-[13px] text-mute">{e && pick(e.title, locale)}{waiting && ` · ${g[0].mode === "pickup" ? t("pickupSoon") : t("dropBy", { date: shortDate(e?.dropOffBy ?? e?.date ?? g[0].createdAt, locale) })}`}</span></span>
                <Pill tone={waiting ? "warm" : "green"}>{t(`status.${g[0].status}`)}</Pill></span>
            </Link>
          );
        })}
        {signups.map((s) => {
          const e = bySlug.get(s.eventSlug);
          return (
            <Link key={s.id} href={`/events/${s.eventSlug}`} className="rounded-[18px] border border-line bg-white">
              <span className={row}><IconTile><UserCheck size={22} /></IconTile>
                <span className="flex flex-1 flex-col gap-0.5"><b>{t("volunteer", { roles: s.roles.map((x) => r(x as "pack")).join(", ") })}</b><span className="text-[13px] text-mute">{e && `${pick(e.title, locale)} · ${shortDate(e.date, locale)}${e.startTime ? `, ${clock(e.startTime)}` : ""}`}</span></span>
                <Pill>{t(`status.${s.status}`)}</Pill></span>
            </Link>
          );
        })}

        {requests.length > 0 && <H2 className="mt-3 lg:text-2xl">{t("requests")}</H2>}
        {requests.map((q) => (
          <Card key={q.id} className={row}><IconTile className="bg-warm text-warm-ink"><Gift size={22} /></IconTile>
            <span className="flex flex-1 flex-col gap-0.5"><b>{cel(q.occasion as "bday")} · {q.forWhom}</b><span className="text-[13px] text-mute">{longDate(q.date, locale)} · {cel(q.cause as "food")}</span></span>
            <Pill tone="warm">{t(`status.${q.status}`)}</Pill></Card>
        ))}
      </div>
    </div>
  );
}
