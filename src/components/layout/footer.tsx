import { getTranslations } from "next-intl/server";
import { getSite } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import { getFeaturedEvent } from "@/lib/content";

export async function Footer() {
  const site = await getSite();
  const [t, next] = await Promise.all([getTranslations("footer"), getFeaturedEvent()]);
  const nav = await getTranslations("nav");
  const drive = next ? `/events/${next.slug}` : "/events";
  const groups = [
    { title: t("explore"), links: [["/events", nav("events")], ["/blog", t("stories")], ["/about", t("documents")]] },
    { title: t("involved"), links: [["/donate", nav("donate")], [drive, t("pledge")], ["/volunteer", nav("volunteer")], ["/celebrate", t("celebrate")]] },
    { title: t("help"), links: [["/faq", nav("faq")], ["/volunteer", t("contact")], ["/privacy", t("privacy")]] },
  ];
  return (
    <footer className="mt-auto bg-night text-[#c9d3cc]">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-7 pb-8 pt-7 lg:grid-cols-4 lg:gap-8 lg:pb-10 lg:pt-14">
        <div className="col-span-2 flex flex-col gap-3 lg:col-span-1">
          <b className="text-[17px] font-extrabold text-white lg:text-xl">{site.name}</b>
          <span className="text-sm leading-relaxed">{[[site.addressLine, site.city].filter(Boolean).join(", "), site.regNo && t("regNo", { no: site.regNo }), site.has80G && site.no80G && `80G ${site.no80G}`].filter(Boolean).map((x) => <span key={String(x)} className="block">{x}</span>)}</span>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="flex flex-col gap-1">
            <b className="mb-1.5 text-[13px] uppercase tracking-[.08em] text-white">{g.title}</b>
            {g.links.map(([href, label]) => <Link key={label} href={href} className="flex min-h-8 items-center text-sm hover:text-white">{label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="border-t border-[#2a3a30]"><div className="wrap py-5 text-[13px] text-[#9fb0a5]">© 2026 {site.name}. {t("tagline")}</div></div>
    </footer>
  );
}
