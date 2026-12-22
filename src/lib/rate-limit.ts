import "server-only";
import { headers } from "next/headers";

// In memory is enough for one server. Move to Redis if you ever run several.
const hits = new Map<string, number[]>();

/** true when this visitor may go ahead */
export async function allow(action: string, max: number, perSeconds = 60) {
  const h = await headers();
  const ip = h.get("fly-client-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${action}:${ip}`;
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (now - (v.at(-1) ?? 0) > 3600e3) hits.delete(k);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < perSeconds * 1000);
  if (recent.length >= max) return false;
  hits.set(key, [...recent, now]);
  return true;
}
