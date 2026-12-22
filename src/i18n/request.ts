import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { isLocale, routing } from "./routing";

export default getRequestConfig(async ({ locale: explicit }) => {
  // Actions and route handlers pass a locale; pages read it from the /[locale] root param.
  const candidate = explicit ?? (await rootLocale());
  const locale = isLocale(candidate) ? candidate : routing.defaultLocale;
  return {
    locale,
    timeZone: "Asia/Kolkata",
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
