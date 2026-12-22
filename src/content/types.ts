import type { Locale } from "@/i18n/routing";

/** Text in one or more languages. Missing languages fall back to English. */
export type Text = { en: string } & Partial<Record<Locale, string>>;
/** What Google shows for a page. Empty parts use the title and summary. */
export type Seo = { title?: Text; description?: Text };
export const pick = (t: Text, locale: string) => t[locale as Locale] ?? t.en;

/** The Google text in this language, then the page's own text in this language, then English. */
export const pickSeo = (own: Text | undefined, usual: Text, locale: string) => own?.[locale as Locale]?.trim() || usual[locale as Locale]?.trim() || own?.en.trim() || usual.en;

export type Person = { name: string; sub: string };
export type Expense = { label: Text; amount: number };
export type EventItem = { key: string; name: Text; needed: number; alreadyPledged: number };
export type RoleKey = "pack" | "hand" | "photo" | "crowd";

export type NgoEvent = {
  slug: string;
  status: "draft" | "upcoming" | "completed" | "cancelled";
  title: Text;
  /** YYYY-MM-DD, India time */
  date: string;
  place: string;
  summary: Text;
  story: Text;
  peopleHelped: number;
  /** "for 120 children" / "80 families helped" */
  audience: Text;
  highlights?: { value: Text; label: Text }[];
  cover: string | null;
  coverAlt: string;
  seo?: Seo;
  /** Last saved in /admin. Filled in by lib/content.ts, not stored. */
  updatedAt?: string;
  photos: (string | null)[];
  bills: (string | null)[];
  expenses: Expense[];
  /** When photos and bills went up, YYYY-MM-DD */
  billsSharedOn?: string;
  /** Rupee target for upcoming drives */
  goal?: number;
  venue?: string;
  /** 24h, India time */
  startTime?: string;
  endTime?: string;
  halfEndTime?: string;
  dropOffBy?: string;
  dropOffAddress?: string;
  pickupArea?: string;
  volunteerSpots?: number;
  roles?: RoleKey[];
  items?: EventItem[];
  /** What was given before or outside the website. Website activity is added on top. */
  offline: {
    raised: number;
    donors: number;
    volunteers: number;
    itemGivers: number;
    people: { donors: Person[]; volunteers: Person[]; items: Person[] };
  };
};
