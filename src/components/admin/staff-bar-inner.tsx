"use client";

import { usePathname } from "@/i18n/navigation";
import { buttonClass } from "../ui/button";

function editLink(path: string) {
  const [, kind, slug] = path.split("/");
  if (kind === "events") return slug ? `/admin/events/${slug}` : "/admin/events";
  if (kind === "blog") return slug ? `/admin/blog/${slug}` : "/admin/blog";
  if (kind === "faq") return "/admin/faq";
  if (!kind || ["about", "privacy", "volunteer"].includes(kind)) return "/admin/settings";
  return null;
}

export default function StaffBarInner({ role }: { role: string }) {
  const path = usePathname();
  const edit = role === "volunteer" ? null : editLink(path);
  if (path === "/field") return null;
  return (
    <div className="fixed bottom-4 right-4 z-10 flex gap-2 rounded-full bg-night p-1.5 shadow-lg max-lg:bottom-3 max-lg:right-3">
      {edit && <a href={edit} className={buttonClass({ size: "sm", variant: "inverse" })}>Edit this page</a>}
      <a href={role === "volunteer" ? "/en/field" : "/admin"} className="flex min-h-10 items-center rounded-full px-4 text-sm font-bold text-white hover:bg-white/10">{role === "volunteer" ? "Field" : "Admin"}</a>
    </div>
  );
}
