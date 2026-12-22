import { z } from "zod";
import { browserEvents, cleanPath, consentedVisitor, deviceOf, isBot, store } from "@/lib/analytics/ingest";
import { getUser } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { atLeast } from "@/lib/staff";

const word = z.string().max(60).regex(/^[\w .-]*$/);
const body = z.object({
  session: z.string().max(40).regex(/^[\w-]*$/), locale: z.enum(["en", "hi", "mr"]), source: word, medium: word.nullish(), campaign: word.nullish(),
  events: z.array(z.object({ name: z.enum(browserEvents), path: z.string().max(200), value: word.optional() })).min(1).max(50),
});

/** Visits from the browser. Always answers 204, so a problem here never shows on the site. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  const ua = req.headers.get("user-agent");
  if (isBot(ua) || !(await allow("analytics", 60))) return done;
  const raw = await req.text();
  if (raw.length > 8192) return done;
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return done; }
  const p = body.safeParse(json);
  if (!p.success) return done;
  const [user, anonId] = await Promise.all([getUser(), consentedVisitor()]);
  // The team's own clicks would distort the numbers.
  if (user && atLeast(user.role, "editor")) return done;
  const items = [];
  for (const e of p.data.events) {
    const path = await cleanPath(e.path);
    if (path) items.push({ name: e.name, path, eventSlug: path.startsWith("/events/") ? path.slice(8) : null, props: e.value ? { value: e.value } : {} });
  }
  try {
    await store(items, { anonId, userId: anonId && user ? user.id : null, sessionId: anonId && p.data.session, locale: p.data.locale, device: deviceOf(ua!), country: req.headers.get("cf-ipcountry"), source: p.data.source.toLowerCase() || "direct", medium: p.data.medium, campaign: p.data.campaign });
  } catch (e) { console.error("Analytics", e); }
  return done;
}
