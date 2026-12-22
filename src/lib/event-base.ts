import type { NgoEvent } from "@/content/types";
import type { EventStats } from "./types";

/** Totals known at build time. Live numbers replace them once the page loads. */
export const baseStats = (e: NgoEvent): EventStats => ({
  raised: e.offline.raised,
  donors: e.offline.donors,
  volunteers: e.offline.volunteers,
  itemGivers: e.offline.itemGivers,
  items: Object.fromEntries((e.items ?? []).map((i) => [i.key, i.alreadyPledged])),
});
