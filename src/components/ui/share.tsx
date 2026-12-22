"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { track } from "@/lib/client/track";
import { Button, type ButtonStyle } from "./button";
import { Chat } from "./icons";

const absolute = (path: string) => new URL(path, window.location.origin).toString();

/** Opens WhatsApp with the text and link already typed. */
export function WhatsAppShare({ text, path, label, ...style }: { text: string; path: string; label?: string } & ButtonStyle) {
  const t = useTranslations("common");
  return (
    <Button {...style} onClick={() => { track("share_click", "whatsapp"); window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${absolute(path)}`)}`, "_blank", "noopener"); }}>
      <Chat size={18} />{label ?? t("shareWhatsapp")}
    </Button>
  );
}

export function CopyLink({ path, ...style }: { path: string } & ButtonStyle) {
  const t = useTranslations("common");
  const [done, setDone] = useState(false);
  return (
    <Button variant="secondary" {...style} onClick={async () => {
      track("share_click", "copy");
      await navigator.clipboard.writeText(absolute(path));
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    }}>
      <span aria-live="polite">{done ? t("copied") : t("copyLink")}</span>
    </Button>
  );
}
