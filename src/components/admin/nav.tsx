/* eslint-disable @next/next/no-html-link-for-pages -- the website has its own root layout, so this is a full page load anyway */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/client/auth";
import { cn } from "@/lib/cn";

type Item = [href: string, label: string, admin?: boolean];
const groups: { title: string; items: Item[] }[] = [
  { title: "", items: [["/admin", "Dashboard"]] },
  { title: "Content", items: [["/admin/events", "Events"], ["/admin/blog", "Blog"], ["/admin/faq", "FAQ"], ["/admin/media", "Photos & files"], ["/admin/settings", "NGO details"]] },
  { title: "People & items", items: [["/admin/approvals", "Approvals"], ["/admin/pledges", "Pledges & pickups"], ["/admin/volunteers", "Volunteers"], ["/admin/celebrations", "Celebrations"], ["/admin/polls", "Polls"], ["/admin/messages", "Messages"]] },
  { title: "Money", items: [["/admin/donations", "Donations", true], ["/admin/reports", "Reports", true]] },
  { title: "Insights", items: [["/admin/analytics", "Analytics"], ["/admin/audit", "History", true]] },
];

export function AdminNav({ name, email, isAdmin, badges, ngo }: { name: string; email: string; isAdmin: boolean; badges: Record<string, number>; ngo: string }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <aside className="bg-night text-[#c9d3cc] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 lg:min-h-18 lg:px-5">
        <Link href="/admin" className="truncate font-extrabold text-white">{ngo} <span className="font-semibold text-brand-mist">Admin</span></Link>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 rounded-full px-3 text-sm font-bold text-white lg:hidden">{open ? "Close" : "Menu"}</button>
      </div>
      <nav aria-label="Admin" className={cn("flex-col gap-4 px-3 pb-4 lg:flex lg:flex-1", open ? "flex" : "hidden")}>
        {groups.map((g) => {
          const items = g.items.filter(([, , admin]) => !admin || isAdmin);
          return items.length > 0 && (
            <div key={g.title} className="flex flex-col gap-0.5">
              {g.title && <span className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-[.08em] text-[#9fb0a5]">{g.title}</span>}
              {items.map(([href, label]) => {
                const on = href === "/admin" ? path === href : path.startsWith(href);
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} className={cn("flex min-h-10 items-center justify-between rounded-lg px-2.5 text-sm font-semibold", on ? "bg-white/12 text-white" : "hover:bg-white/6 hover:text-white")}>
                    {label}{badges[href] > 0 && <span className="rounded-full bg-warm px-2 py-0.5 text-xs font-bold text-warm-ink">{badges[href]}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
        <div className="mt-auto flex flex-col gap-0.5 border-t border-white/10 pt-3 text-sm">
          <span className="truncate px-2.5 font-bold text-white">{name}</span><span className="truncate px-2.5 pb-1 text-xs">{email} · {isAdmin ? "Admin" : "Editor"}</span>
          <a href="/en" className="flex min-h-10 items-center rounded-lg px-2.5 font-semibold hover:bg-white/6">Open website</a>
          <button type="button" onClick={async () => { await authClient.signOut(); router.refresh(); }} className="min-h-10 rounded-lg px-2.5 text-left font-semibold hover:bg-white/6">Log out</button>
        </div>
      </nav>
    </aside>
  );
}
