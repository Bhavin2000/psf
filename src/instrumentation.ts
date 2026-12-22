/**
 * Pages are built from the content as it was at build time. When the server restarts, edits made since then live
 * only in the database, so every content page is rebuilt on its next visit.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return void setTimeout(openEveryPageOnce, 1500);
  // Without a secret of your own, only this process can call the address.
  process.env.PURGE_SECRET ||= crypto.randomUUID();
  const refresh = async (triesLeft: number) => {
    const res = await fetch(`http://127.0.0.1:${process.env.PORT || 3000}/api/purge`, {
      method: "POST", headers: { Authorization: `Bearer ${process.env.PURGE_SECRET}`, "Content-Type": "application/json" }, body: '{"paths":[]}',
    }).catch(() => null);
    if (res?.ok) return;
    if (triesLeft) setTimeout(refresh, 1000, triesLeft - 1);
    else console.error("Could not refresh the pages after starting. Call /api/purge by hand.");
  };
  setTimeout(refresh, 500, 20);
}

/**
 * `next dev` compiles a page when it is first opened, which makes that click take seconds. Opening the pages here,
 * one after another, moves the wait to the first minute after starting. DEV_WARMUP=off turns it off.
 */
async function openEveryPageOnce() {
  if (process.env.DEV_WARMUP === "off") return;
  const site = ["", "/events", "/donate", "/events/school-kit-drive", "/events/diwali-ration-drive", "/about", "/blog", "/volunteer", "/faq", "/celebrate", "/account", "/privacy", "/field"].map((p) => `/en${p}`);
  const api = ["/api/auth/get-session", "/api/impact", "/api/events/school-kit-drive/stats", "/api/polls/none", "/api/e"];
  const admin = ["", "/events", "/events/none", "/events/new", "/pledges", "/approvals", "/volunteers", "/celebrations", "/messages", "/donations", "/reports", "/analytics", "/blog", "/blog/new", "/faq", "/polls", "/media", "/settings", "/audit"].map((p) => `/admin${p}`);
  const started = Date.now();
  console.log("Getting the pages ready in the background. Clicks are slower until this is done.");
  // The User-Agent keeps these visits out of Analytics.
  for (const path of [...site.slice(0, 2), ...api, ...site.slice(2), ...admin]) await fetch(`http://127.0.0.1:${process.env.PORT || 3000}${path}`, { headers: { "User-Agent": "warmup-bot" }, redirect: "manual" }).then((r) => r.text()).catch(() => null);
  console.log(`All pages are ready (${Math.round((Date.now() - started) / 1000)}s).`);
}
