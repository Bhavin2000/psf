export type EventStats = { raised: number; donors: number; volunteers: number; itemGivers: number; items: Record<string, number> };
export type SupporterTab = "donors" | "volunteers" | "items";
/** An empty name means the person chose to stay anonymous. */
export type Supporter = { name: string; sub: string; roles?: string[]; isYou: boolean };
export type SupportersPage = { people: Supporter[]; next: number | null; named: number };
export type PollResult = { votes: Record<string, number>; mine: string | null; open: boolean };
export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string; fields?: Record<string, string> };
