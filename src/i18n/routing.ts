import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hi", "mr"],
  defaultLocale: "en",
  localePrefix: "always",
  // The URL alone decides the language, so every page can be cached at the edge.
  localeDetection: false,
  // Cloudflare never stores an answer that sets a cookie.
  localeCookie: false,
});

export type Locale = (typeof routing.locales)[number];
export const isLocale = (v: unknown): v is Locale => routing.locales.includes(v as Locale);
