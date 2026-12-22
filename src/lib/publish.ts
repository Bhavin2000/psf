import "server-only";
import { routing } from "@/i18n/routing";
import { config } from "@/config/site";
import { updateTag } from "next/cache";

export type ContentKind = "events" | "posts" | "faqs" | "polls" | "site";

const g = globalThis as unknown as { __purge?: { paths: Set<string>; timer?: NodeJS.Timeout } };
const queue = (g.__purge ??= { paths: new Set() });

/** Collects paths for 30 seconds, then clears them at Cloudflare in one call. Does nothing without the two keys. */
export function purgeEdge(paths: string[]) {
  if (!process.env.CF_API_TOKEN || !process.env.CF_ZONE_ID) return;
  paths.forEach((p) => queue.paths.add(p));
  queue.timer ??= setTimeout(flush, 30_000);
}

async function flush() {
  const paths = [...queue.paths];
  queue.paths.clear();
  queue.timer = undefined;
  const host = new URL(config.url).host;
  const urls = paths.flatMap((p) => routing.locales.map((l) => `${host}/${l}${p}`));
  const batches = paths.includes("*") ? [{ purge_everything: true }] : Array.from({ length: Math.ceil(urls.length / 30) }, (_, i) => ({ prefixes: urls.slice(i * 30, i * 30 + 30) }));
  for (const body of batches) {
    try {
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CF_ZONE_ID}/purge_cache`, {
        method: "POST", headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      console.log("Cloudflare purge", res.status, paths.join(" "));
    } catch (e) { console.error("Cloudflare purge failed", e); }
  }
}

/** Call from a server action after saving. The next visitor gets a freshly built page. */
export function publish(kind: ContentKind, slug?: string) {
  updateTag(kind);
  purgeEdge({
    // The next drive and the NGO details are in the header of every page.
    events: ["*"], site: ["*"],
    posts: ["/blog", `/blog/${slug}`], faqs: ["/faq"], polls: ["/events", "/celebrate"],
  }[kind]);
}
