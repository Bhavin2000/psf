"use client";

import useSWR, { mutate } from "swr";
import type { EventStats } from "../types";

export const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
};

/** Pages are static, so they ship with the last known totals and this brings in the live ones. */
export function useEventStats(slug: string, initial: EventStats) {
  return useSWR<EventStats>(`/api/events/${slug}/stats`, fetcher, { fallbackData: initial, revalidateOnFocus: false }).data ?? initial;
}

/** After giving something: refresh every total and list for the drive. */
export const refreshEvent = (slug: string) => mutate((key) => typeof key === "string" ? key.includes(`/api/events/${slug}/`) : false);
