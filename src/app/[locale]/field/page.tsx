import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Attendance, FieldReceive, FieldUpload } from "@/components/field/field-tools";
import { LoginButton } from "@/components/auth/login-button";
import { buttonClass } from "@/components/ui/button";
import { Card, H2, Photo, Pill, Skeleton } from "@/components/ui/primitives";
import { pick } from "@/content/types";
import { today } from "@/lib/analytics/ingest";
import { getUser, type SessionUser } from "@/lib/auth";
import { getEvents } from "@/lib/content";
import { getDb } from "@/lib/db";
import { itemPledges, submissions, user as users, volunteerSignups } from "@/lib/db/schema";
import { clock, longDate, rupees } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { atLeast } from "@/lib/staff";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("field"), getLocale()]);
  return pageMeta(locale, "/field", t("title"), undefined, { noIndex: true });
}

/** Phone page for volunteers on a drive day. Phone numbers and addresses show only for their own pickups. */
export default function FieldPage() {
  return <section className="wrap flex max-w-160 flex-col gap-4 py-6"><Suspense fallback={<><Skeleton className="h-16" /><Skeleton className="h-72" /></>}><Gate /></Suspense></section>;
}

async function Gate() {
  const [user, t] = await Promise.all([getUser(), getTranslations("field")]);
  if (user && atLeast(user.role, "volunteer")) return <Field user={user} />;
  return <div className="flex flex-col items-center gap-3.5 py-12 text-center"><h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1><p className="text-soft">{t("noAccess")}</p>{!user && <LoginButton size="lg">{t("login")}</LoginButton>}</div>;
}

async function Field({ user }: { user: SessionUser }) {
  const db = await getDb();
  const weekAgo = new Date(Date.parse(today()) - 7 * 864e5).toISOString().slice(0, 10);
  const [t, r, locale, all] = await Promise.all([getTranslations("field"), getTranslations("roles"), getLocale(), getEvents()]);
  // Bills are often photographed a few days after the drive.
  const events = all.filter((e) => e.status === "upcoming" || e.date >= weekAgo).sort((a, b) => a.date.localeCompare(b.date));
  const slugs = events.map((e) => e.slug);
  const [people, pledges, mine] = await Promise.all([
    slugs.length ? db.select({ v: volunteerSignups, name: users.name }).from(volunteerSignups).innerJoin(users, eq(users.id, volunteerSignups.userId)).where(and(inArray(volunteerSignups.eventSlug, slugs), ne(volunteerSignups.status, "cancelled"))).orderBy(asc(users.name)) : [],
    slugs.length ? db.select().from(itemPledges).where(and(inArray(itemPledges.eventSlug, slugs), inArray(itemPledges.status, ["pledged", "partly_received"]))).orderBy(asc(itemPledges.createdAt)) : [],
    db.select().from(submissions).where(eq(submissions.userId, user.id)).orderBy(desc(submissions.createdAt)).limit(12),
  ]);
  return (
    <>
      <div className="flex flex-col gap-1"><h1 className="text-[28px] font-extrabold tracking-tight">{t("title")}</h1><p className="text-soft">{t("intro")}</p></div>
      {!events.length && <Card className="p-6 text-center text-soft">{t("noDrives")}</Card>}
      {events.map((e) => {
        const came = people.filter((p) => p.v.eventSlug === e.slug);
        const groups = [...Map.groupBy(pledges.filter((p) => p.eventSlug === e.slug), (p) => p.groupId).values()];
        const drops = groups.filter((g) => g[0].mode === "dropoff"), picks = groups.filter((g) => g[0].mode === "pickup" && g[0].assignedTo === user.id);
        const items = (g: typeof pledges) => g.map((p) => <FieldReceive key={`${p.id}${p.qtyReceived}`} id={p.id} qty={p.qty} received={p.qtyReceived} name={pick(e.items?.find((i) => i.key === p.itemKey)?.name ?? { en: p.itemKey }, locale)} />);
        return (
          <Card key={e.slug} className="flex flex-col gap-4 p-4.5">
            <div className="flex flex-col gap-0.5"><H2>{pick(e.title, locale)}</H2><span className="text-sm text-mute">{longDate(e.date, locale)}{e.startTime && ` · ${clock(e.startTime)}`}{e.venue && ` · ${e.venue}`}</span></div>
            <details open={e.date === today()} className="border-t border-line pt-3"><summary className="min-h-11 content-center font-extrabold">{t("people")} · {came.length}</summary>{came.length ? <ul className="flex flex-col divide-y divide-hair">{came.map(({ v, name }) => <li key={v.id} className="flex items-center justify-between gap-3 py-2.5"><span className="flex flex-col"><b>{name}</b><span className="text-[13px] text-mute">{v.roles.map((x) => r(x as "pack")).join(", ")}</span></span><Attendance id={v.id} status={v.status} /></li>)}</ul> : <p className="pb-2 text-sm text-soft">{t("noPeople")}</p>}</details>
            <details open={picks.length > 0} className="border-t border-line pt-3"><summary className="min-h-11 content-center font-extrabold">{t("pickups")} · {picks.length}</summary>{picks.length ? <div className="flex flex-col gap-3">{picks.map((g) => <div key={g[0].groupId} className="flex flex-col gap-3 rounded-xl bg-canvas p-3.5"><span className="flex flex-col"><b>{g[0].name}</b><span className="text-sm">{g[0].pickupAddress}</span></span><div className="grid grid-cols-2 gap-2"><a href={`tel:+91${g[0].phone}`} className={buttonClass({ variant: "secondary", size: "sm" })}>{t("call")}</a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g[0].pickupAddress ?? "")}`} target="_blank" rel="noopener" className={buttonClass({ variant: "secondary", size: "sm" })}>{t("map")}</a></div>{items(g)}</div>)}</div> : <p className="pb-2 text-sm text-soft">{t("noPicks")}</p>}</details>
            <details className="border-t border-line pt-3"><summary className="min-h-11 content-center font-extrabold">{t("dropoffs")} · {drops.length}</summary>{drops.length ? <div className="flex flex-col gap-3">{drops.map((g) => <div key={g[0].groupId} className="flex flex-col gap-3 rounded-xl bg-canvas p-3.5"><b>{g[0].name}</b>{items(g)}</div>)}</div> : <p className="pb-2 text-sm text-soft">{t("noDrops")}</p>}</details>
          </Card>
        );
      })}
      {events.length > 0 && <Card className="flex flex-col gap-4 p-4.5"><H2>{t("add")}</H2><FieldUpload events={events.map((e) => [e.slug, pick(e.title, locale)])} /></Card>}
      {mine.length > 0 && <><H2>{t("mine")}</H2><div className="grid grid-cols-3 gap-2.5">{mine.map((s) => <div key={s.id} className="flex flex-col items-start gap-1.5"><Photo src={s.url} alt={s.note ?? t(s.kind)} sizes="200px" className="aspect-square w-full rounded-xl" /><Pill tone={s.status === "approved" ? "green" : s.status === "pending" ? "warm" : "sand"}>{t(s.status)}</Pill>{s.kind === "bill" && <span className="text-xs text-mute">{rupees(s.amount ?? 0)}</span>}</div>)}</div></>}
    </>
  );
}
