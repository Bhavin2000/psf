import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getSite } from "@/lib/site";
import { pick, type Text } from "@/content/types";
import { routing, type Locale } from "@/i18n/routing";

const og = { en: "en_IN", hi: "hi_IN", mr: "mr_IN" };

/** Languages in which every one of these texts exists. English always does. */
export const languagesOf = (...texts: Text[]): Locale[] => routing.locales.filter((l) => l === "en" || texts.every((t) => t[l]?.trim()));

/** The page's title for Google, with your area in it once it is filled in under /admin/settings. */
export async function seoTitle(page: "home" | "events" | "donate" | "volunteer" | "blog" | "celebrate" | "faq" | "about") {
  const [t, site, locale] = await Promise.all([getTranslations("seo"), getSite(), getLocale()]);
  const area = pick(site.areas, locale);
  if (area && (page === "home" || page === "events" || page === "donate" || page === "volunteer")) return t(`${page}In`, { area });
  return t(page);
}

type Extra = { image?: string | null; noIndex?: boolean; languages?: Locale[]; article?: { publishedTime: string; modifiedTime?: string } };

/** Title, description, share preview and language links for one page. */
export async function pageMeta(locale: string, path: string, title: string, description?: string, extra: Extra = {}): Promise<Metadata> {
  const site = await getSite();
  const url = (l: string) => `/${l}${path}`;
  const languages = extra.languages ?? routing.locales;
  // A page that isn't translated yet shows the English text, so Google is sent to the English address.
  const canonical = url(languages.some((l) => l === locale) ? locale : "en");
  const images = [extra.image || "/api/share/og"];
  return {
    title,
    description,
    alternates: { canonical, languages: { ...Object.fromEntries(languages.map((l) => [l, url(l)])), "x-default": url("en") } },
    openGraph: { title, description, url: canonical, siteName: site.name, locale: og[locale as Locale], images, ...(extra.article ? { type: "article" as const, ...extra.article } : { type: "website" as const }) },
    twitter: { card: "summary_large_image", title, description, images },
    ...(extra.noIndex && { robots: { index: false } }),
  };
}
