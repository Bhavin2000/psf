import { config, hasName, type Site } from "@/config/site";
import type { Post } from "@/content/posts";
import { pick, type NgoEvent } from "@/content/types";
import { languagesOf } from "./meta";

// schema.org descriptions of the NGO, its drives and stories. Only facts that are also visible on the page.

/** Leaves out sample values such as "[+91 XXXXX XXXXX]": Google should never learn those. */
export const real = (v: string) => (v.includes("[") ? "" : v.trim());
const full = (path: string) => (path.startsWith("http") ? path : `${config.url}${path}`);
const id = `${config.url}/#ngo`;
const context = { "@context": "https://schema.org" };

export function ngo(site: Site) {
  const name = hasName(site) ? site.name : "";
  const [street, city, phone, email, regNo] = [site.addressLine, site.city, site.phone, site.email, site.regNo].map(real);
  const area = real(site.areas.en);
  return {
    ...context, "@type": "NGO", "@id": id, name: name || undefined, url: config.url, logo: full("/icon.svg"), image: site.heroPhoto ? full(site.heroPhoto) : undefined,
    telephone: phone || undefined, email: email || undefined, identifier: regNo || undefined, areaServed: area || undefined,
    address: city ? { "@type": "PostalAddress", streetAddress: street || undefined, addressLocality: city, addressCountry: "IN" } : undefined,
    sameAs: site.social.length ? site.social : undefined,
  };
}

export const website = (site: Site) => ({ ...context, "@type": "WebSite", name: hasName(site) ? site.name : undefined, url: config.url, publisher: { "@id": id } });

export const faqPage = (items: { q: string; a: string }[]) => ({ ...context, "@type": "FAQPage", mainEntity: items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

const crumbs = (locale: string, section: [path: string, name: string], title: string) => ({
  ...context, "@type": "BreadcrumbList",
  itemListElement: [{ "@type": "ListItem", position: 1, name: section[1], item: `${config.url}/${locale}${section[0]}` }, { "@type": "ListItem", position: 2, name: title }],
});
const publisher = (site: Site) => ({ "@type": "NGO", "@id": id, name: hasName(site) ? site.name : undefined, url: config.url });

/** Upcoming drives with a time are events people can come to. Past ones only get their place in the site. */
export function eventData(site: Site, e: NgoEvent, locale: string, section: string) {
  const title = pick(e.title, locale);
  const trail = crumbs(locale, ["/events", section], title);
  if (e.status !== "upcoming" || !e.startTime) return trail;
  const at = (time: string) => `${e.date}T${time}:00+05:30`;
  return [trail, {
    ...context, "@type": "Event", name: title, description: pick(e.summary, locale), url: `${config.url}/${locale}/events/${e.slug}`, startDate: at(e.startTime), endDate: e.endTime ? at(e.endTime) : undefined,
    eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", image: [full(e.cover ?? `/api/share/${e.slug}`)],
    location: { "@type": "Place", name: real(e.venue ?? "") || e.place, address: { "@type": "PostalAddress", streetAddress: real(e.venue ?? "") || undefined, addressLocality: e.place, addressCountry: "IN" } }, organizer: publisher(site),
  }];
}

export function postData(site: Site, p: Post, locale: string, section: string) {
  const title = pick(p.title, locale);
  const author = p.author === "The team" ? "" : real(p.author);
  return [crumbs(locale, ["/blog", section], title), {
    ...context, "@type": "BlogPosting", headline: title, description: pick(p.excerpt, locale), datePublished: p.date, dateModified: p.updatedAt ?? p.date, inLanguage: languagesOf(p.title, p.body).some((l) => l === locale) ? locale : "en",
    image: p.cover ? [full(p.cover)] : undefined, author: author ? { "@type": "Person", name: author } : publisher(site), publisher: publisher(site), mainEntityOfPage: `${config.url}/${locale}/blog/${p.slug}`,
  }];
}
