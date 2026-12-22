import type { ReactNode } from "react";
import { getSite } from "@/lib/site";
import { buttonClass, type ButtonStyle } from "./ui/button";
import { Chat } from "./ui/icons";

/** Shows nothing until a WhatsApp number is saved in the settings. */
export async function WhatsAppChat({ children, ...style }: { children: ReactNode } & ButtonStyle) {
  const { whatsapp } = await getSite();
  return whatsapp ? <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" className={buttonClass(style)}><Chat size={18} />{children}</a> : null;
}
