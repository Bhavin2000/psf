const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹1,25,000 — Indian grouping in every language. */
export const rupees = (n: number) => `₹${inr.format(n)}`;

/** ₹1.4L for tight spaces. */
export function rupeesShort(n: number) {
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(1)}L`;
  return rupees(n);
}

const tag = (locale: string) => ({ hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn" })[locale] ?? "en-GB";
const toDate = (d: string | Date) => (typeof d === "string" && d.length === 10 ? new Date(`${d}T00:00:00+05:30`) : new Date(d));

export const longDate = (d: string | Date, locale = "en") =>
  new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(toDate(d)).replace("Sept", "Sep");

export const shortDate = (d: string | Date, locale = "en") =>
  new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(toDate(d)).replace("Sept", "Sep");

export const monthYear = (d: string | Date, locale = "en") =>
  new Intl.DateTimeFormat(tag(locale), { month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(toDate(d)).replace("Sept", "Sep");

/** "13:00" → "1 pm" */
export function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** Indian financial year, e.g. "2026-27". */
export function financialYear(d: Date) {
  const ist = new Date(d.getTime() + 5.5 * 3600e3);
  const y = ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

/** "Rahul Sharma" → "Rahul S." */
export function publicName(full: string) {
  const parts = full.trim().split(/\s+/);
  const last = parts.length > 1 ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(parts.at(-1)!)][0]?.segment : "";
  return last ? `${parts[0]} ${last.toUpperCase()}.` : parts[0];
}

export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => [...p][0]?.toUpperCase() ?? "").join("") || "?";

export const percent = (part: number, whole: number) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);

export const methodLabel = (m: string | null) => ({ upi: "UPI", card: "Card", netbanking: "Netbanking", wallet: "Wallet", test: "Test payment" })[m ?? ""] ?? m ?? "";
