import "server-only";
import { count, eq } from "drizzle-orm";
import { getActivePoll } from "./content";
import { getDb } from "./db";
import { pollVotes } from "./db/schema";
import type { PollResult } from "./types";

/** Open until the end of the closing day, India time. */
export const pollOpen = (closesOn: string) => Date.now() < Date.parse(`${closesOn}T23:59:59+05:30`);

export async function pollResult(id: string, userId?: string): Promise<PollResult | null> {
  const poll = await getActivePoll();
  if (poll?.id !== id) return null;
  const db = await getDb();
  const [rows, all] = await Promise.all([
    db.select({ key: pollVotes.optionKey, n: count() }).from(pollVotes).where(eq(pollVotes.pollId, id)).groupBy(pollVotes.optionKey),
    userId ? db.select().from(pollVotes).where(eq(pollVotes.userId, userId)) : [],
  ]);
  const online = new Map(rows.map((r) => [r.key, r.n]));
  return {
    votes: Object.fromEntries(poll.options.map((o) => [o.key, o.offlineVotes + (online.get(o.key) ?? 0)])),
    mine: all.find((v) => v.pollId === id)?.optionKey ?? null,
    open: pollOpen(poll.closesOn),
  };
}
