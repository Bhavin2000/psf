"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const links = [["/", "home"], ["/events", "events"], ["/blog", "blog"], ["/about", "about"], ["/volunteer", "volunteer"], ["/faq", "faq"]] as const;

export function NavLinks({ className, compact }: { className?: string; compact?: boolean }) {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <nav aria-label={t("main")} className={className}>
      {links.map(([href, key]) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className={cn("flex h-10 shrink-0 items-center rounded-full font-semibold", compact ? "px-3 text-sm" : "px-3.5 text-[15px]", on ? "bg-brand-soft font-bold text-brand-ink" : "text-soft hover:bg-sand")}>
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
