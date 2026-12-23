/**
 * Pages are built from the content as it was at build time. When the server restarts, edits made since then live
 * only in the database, so every content page is rebuilt on its next visit.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return void setTimeout(openEveryPageOnce, 1500);
  // Without a secret of your own, only this process can call the address.
  process.env.PURGE_SECRET ||= crypto.randomUUID();
  process.env.CRON_SECRET ||= crypto.randomUUID();
  const call = (path: string, secret: string | undefined, body: string) => fetch(`http://127.0.0.1:${process.env.PORT || 3000}${path}`, { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body }).catch(() => null);
  const refresh = async (triesLeft: number) => {
    const res = await call("/api/purge", process.env.PURGE_SECRET, '{"paths":[]}');
    // From here on /api/health answers "ok", and Fly starts sending visitors.
    if (res?.ok) return void (process.env.PAGES_FRESH = "1");
    if (triesLeft) setTimeout(refresh, 250, triesLeft - 1);
    else console.error("Could not refresh the pages after starting. Call /api/purge by hand.");
  };
  setTimeout(refresh, 100, 60);
  // Between 3 and 4 at night in India: tidy up analytics.
  setInterval(() => {
    if (new Date(Date.now() + 5.5 * 3600e3).getUTCHours() === 3) call("/api/cron/rollup", process.env.CRON_SECRET, "{}").then((r) => console.log("Nightly analytics clean-up", r?.status ?? "failed"));
  }, 3600e3);
}

/**
 * `next dev` compiles a page when it is first opened, which makes that click take seconds. Opening the pages here,
 * one after another, moves the wait to the first minute after starting. DEV_WARMUP=off turns it off.
 */
async function openEveryPageOnce() {
  if (process.env.DEV_WARMUP === "off") return;
  const site = ["", "/events", "/donate", "/events/none", "/blog/none", "/about", "/blog", "/volunteer", "/faq", "/celebrate", "/account", "/privacy", "/field"].map((p) => `/en${p}`);
  const api = ["/api/auth/get-session", "/api/impact", "/api/events/none/stats", "/api/polls/none", "/api/e"];
  const admin = ["", "/events", "/events/none", "/events/new", "/pledges", "/approvals", "/volunteers", "/celebrations", "/messages", "/donations", "/reports", "/analytics", "/blog", "/blog/new", "/faq", "/polls", "/media", "/settings", "/audit"].map((p) => `/admin${p}`);
  const started = Date.now();
  console.log("Getting the pages ready in the background. Clicks are slower until this is done.");
  // The User-Agent keeps these visits out of Analytics.
  for (const path of [...site.slice(0, 2), ...api, ...site.slice(2), ...admin]) await fetch(`http://127.0.0.1:${process.env.PORT || 3000}${path}`, { headers: { "User-Agent": "warmup-bot" }, redirect: "manual" }).then((r) => r.text()).catch(() => null);
  console.log(`All pages are ready (${Math.round((Date.now() - started) / 1000)}s).`);
}
