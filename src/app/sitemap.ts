import type { MetadataRoute } from "next";
import { config } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getEvents, getPosts } from "@/lib/content";
import { languagesOf } from "@/lib/meta";

/** Every public page in every language it is really written in. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, posts] = await Promise.all([getEvents(), getPosts()]);
  const entry = (path: string, languages: readonly string[], lastModified?: string) => {
    const url = (l: string) => `${config.url}/${l}${path}`;
    return languages.map((l) => ({ url: url(l), lastModified, alternates: { languages: Object.fromEntries([...languages.map((x) => [x, url(x)]), ["x-default", url("en")]]) } }));
  };
  const newest = (list: { updatedAt?: string }[]) => list.map((x) => x.updatedAt ?? "").sort().at(-1) || undefined;
  return [
    ...["", "/about", "/volunteer", "/faq", "/celebrate", "/donate", "/privacy"].flatMap((p) => entry(p, routing.locales)),
    ...entry("/events", routing.locales, newest(events)), ...entry("/blog", routing.locales, newest(posts)),
    ...events.flatMap((e) => entry(`/events/${e.slug}`, languagesOf(e.title, e.story), e.updatedAt)),
    ...posts.flatMap((p) => entry(`/blog/${p.slug}`, languagesOf(p.title, p.body), p.updatedAt ?? p.date)),
  ];
}
