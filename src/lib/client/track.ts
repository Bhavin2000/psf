"use client";

type Name = "page_view" | "tab_view" | "amount_pick" | "blog_read" | "share_click" | "lang_change";
type Item = { name: Name; path: string; value?: string };
export type Consent = "yes" | "no" | null;

const YEAR = 60 * 60 * 24 * 365;
const cookie = (name: string) => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1] ?? null;
const setCookie = (name: string, value: string, age = YEAR) => { document.cookie = `${name}=${value}; path=/; max-age=${age}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`; };
const allowed = () => readConsent() === "yes";
/** Only with consent, and gone when the tab closes. */
const store = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };

/** A browser that sends the Global Privacy Control signal has already said no. */
export const readConsent = (): Consent => ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? "no" : (cookie("consent") as Consent));

const listeners = new Set<() => void>();
export const onConsent = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export function saveConsent(yes: boolean) {
  setCookie("consent", yes ? "yes" : "no");
  if (yes) setCookie("aid", cookie("aid") ?? crypto.randomUUID());
  else setCookie("aid", "", 0);
  listeners.forEach((fn) => fn());
}

/** New after 30 quiet minutes. */
function session() {
  if (!allowed()) return "";
  const [id, at] = (store.get("visit") ?? "").split("|");
  const current = id && Date.now() - Number(at) < 30 * 60e3 ? id : Math.random().toString(36).slice(2, 12);
  store.set("visit", `${current}|${Date.now()}`);
  return current;
}

const word = (v: string | null) => v?.replace(/[^\w .-]/g, "").slice(0, 60) || null;
/** Where this visit came from, remembered from its first page. */
let first: { source: string; medium: string | null; campaign: string | null } | undefined;
function origin() {
  if (first) return first;
  const saved = allowed() && store.get("origin");
  if (saved) return (first = JSON.parse(saved) as NonNullable<typeof first>);
  const q = new URLSearchParams(location.search);
  const host = document.referrer && new URL(document.referrer).host;
  const names: [RegExp, string][] = [[/google\./, "google"], [/instagram/, "instagram"], [/facebook|fb\./, "facebook"], [/whatsapp|wa\.me/, "whatsapp"], [/t\.co|twitter|^x\.com/, "x"], [/youtube/, "youtube"], [/linkedin|lnkd/, "linkedin"]];
  const o = {
    source: word(q.get("utm_source")) ?? (host && host !== location.host ? (names.find(([r]) => r.test(host))?.[1] ?? word(host.replace(/^www\./, ""))!) : "direct"),
    medium: word(q.get("utm_medium")), campaign: word(q.get("utm_campaign")),
  };
  if (allowed()) store.set("origin", JSON.stringify(o));
  return (first = o);
}

const queue: Item[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
  clearTimeout(timer);
  timer = undefined;
  if (!queue.length) return;
  const events = queue.splice(0, 50);
  navigator.sendBeacon("/api/e", JSON.stringify({ session: session(), locale: document.documentElement.lang, ...origin(), events }));
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());

export function track(name: Name, value?: string) {
  queue.push({ name, path: location.pathname, ...(value && { value: word(value) ?? undefined }) });
  timer ??= setTimeout(flush, 5000);
}
