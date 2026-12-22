"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Pill } from "../ui/primitives";

const subscribe = () => () => {};
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

/** Counted in the visitor's browser: a cached page would go stale by tomorrow. */
export function DaysLeft({ date, prefix }: { date: string; prefix?: string }) {
  const t = useTranslations("common");
  const now = useSyncExternalStore(subscribe, today, () => null);
  const n = now ? Math.round((Date.parse(date) - Date.parse(now)) / 864e5) : -1;
  const text = [prefix, n >= 0 && t("daysLeft", { n })].filter(Boolean).join(" · ");
  return text ? <Pill tone="warm">{text}</Pill> : null;
}
