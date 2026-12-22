import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";

export default async function NotFound() {
  const [t, nav] = await Promise.all([getTranslations("error"), getTranslations("nav")]);
  return (
    <section className="wrap flex max-w-150 flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight lg:text-[44px]">{t("notFound")}</h1><p className="text-soft">{t("notFoundBody")}</p>
      <div className="flex flex-wrap justify-center gap-2.5"><ButtonLink href="/">{nav("home")}</ButtonLink><ButtonLink href="/events" variant="secondary">{nav("events")}</ButtonLink></div>
    </section>
  );
}
