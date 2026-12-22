import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CompletedEvent } from "@/components/event/completed-event";
import { UpcomingEvent } from "@/components/event/upcoming-event";
import { pick, pickSeo } from "@/content/types";
import { getEvent, staticSlugs } from "@/lib/content";
import { JsonLd } from "@/components/json-ld";
import { languagesOf, pageMeta } from "@/lib/meta";
import { getSite } from "@/lib/site";
import { eventData } from "@/lib/structured-data";

// Every known page is prebuilt and prefetched, so it already opens instantly. Only an unknown address has to wait.
export const instant = false;
export const generateStaticParams = () => staticSlugs("events");

export async function generateMetadata({ params }: PageProps<"/[locale]/events/[slug]">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const event = await getEvent(slug);
  if (!event) return { title: (await getTranslations("error"))("notFound") };
  const title = pickSeo(event.seo?.title, event.title, locale);
  return pageMeta(locale, `/events/${slug}`, title === pick(event.title, locale) && !title.includes(event.place) ? `${title}, ${event.place}` : title, pickSeo(event.seo?.description, event.summary, locale), { image: event.cover ?? `/api/share/${slug}`, languages: languagesOf(event.title, event.story) });
}

export default async function EventPage({ params }: PageProps<"/[locale]/events/[slug]">) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();
  const [site, locale] = await Promise.all([getSite(), getLocale()]);
  return (
    <>
      <JsonLd data={eventData(site, event, locale, (await getTranslations("nav"))("events"))} />
      {event.status === "upcoming" ? <UpcomingEvent event={event} /> : <CompletedEvent event={event} />}
    </>
  );
}
