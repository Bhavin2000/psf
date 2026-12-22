import { z } from "zod";

// What /admin may save. Runs on the server for every save.

const line = (max = 200) => z.string().trim().max(max);
const need = (label: string, max = 200) => line(max).min(1, `${label} is missing`);
/** Three languages; empty ones are dropped so the site falls back to English. */
const text = (label: string, max = 300) =>
  z.object({ en: need(`${label} (English)`, max), hi: line(max).optional(), mr: line(max).optional() }).transform(({ en, hi, mr }) => ({ en, ...(hi && { hi }), ...(mr && { mr }) }));
const optionalText = (max = 300) =>
  z.object({ en: line(max), hi: line(max).optional(), mr: line(max).optional() }).transform(({ en, hi, mr }) => ({ en, ...(hi && { hi }), ...(mr && { mr }) }));
const day = (label: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, `${label}: pick a date`);
const optionalDay = z.preprocess((v) => v || undefined, z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional());
const time = z.preprocess((v) => v || undefined, z.string().regex(/^\d{2}:\d{2}$/).optional());
const money = z.number().int("Use whole rupees").min(0).max(100_000_000);
const count = z.number().int().min(0).max(10_000_000);
const optionalLine = z.preprocess((v) => v || undefined, line(300).optional());
/** Only our own uploads: an unknown image host would break the page that shows it. */
const file = z.string().max(500).refine((v) => v.startsWith("/") || (!!process.env.R2_PUBLIC_URL && v.startsWith(process.env.R2_PUBLIC_URL)), "Upload the file here instead of linking to another site");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Address: use small letters, numbers and dashes").max(80);
const person = z.object({ name: line(80), sub: line(80) });

const seo = z.object({ title: optionalText(120).optional(), description: optionalText(320).optional() }).optional();

export const eventSchema = z.object({
  slug, status: z.enum(["draft", "upcoming", "completed", "cancelled"]),
  title: text("Title", 120), date: day("Date"), place: need("Place", 120), summary: text("Short summary"), story: text("Story", 5000),
  peopleHelped: count, audience: text("Who it helps", 120),
  highlights: z.array(z.object({ value: text("Highlight number", 40), label: text("Highlight label", 60) })).max(4).optional(),
  cover: file.nullable(), coverAlt: need("Photo description"), seo, photos: z.array(file.nullable()).max(40), bills: z.array(file.nullable()).max(60),
  expenses: z.array(z.object({ label: text("Expense name", 120), amount: money })).max(60), billsSharedOn: optionalDay,
  goal: money.optional(), venue: optionalLine, startTime: time, endTime: time, halfEndTime: time, dropOffBy: optionalDay, dropOffAddress: optionalLine, pickupArea: optionalLine,
  volunteerSpots: count.optional(), roles: z.array(z.enum(["pack", "hand", "photo", "crowd"])).optional(),
  items: z.array(z.object({ key: slug, name: text("Item name", 80), needed: count, alreadyPledged: count })).max(30).optional(),
  offline: z.object({ raised: money, donors: count, volunteers: count, itemGivers: count, people: z.object({ donors: z.array(person).max(500), volunteers: z.array(person).max(500), items: z.array(person).max(500) }) }),
}).superRefine((e, ctx) => {
  const keys = (e.items ?? []).map((i) => i.key);
  if (new Set(keys).size !== keys.length) ctx.addIssue({ code: "custom", message: "Two items have the same name" });
  if (e.status === "upcoming" && e.volunteerSpots && !e.roles?.length) ctx.addIssue({ code: "custom", message: "Pick at least one volunteer role" });
});

export const postSchema = z.object({
  slug, category: z.enum(["drive", "vol", "upd"]), title: text("Title", 160), excerpt: text("Short summary", 400), author: need("Author", 80), date: day("Date"),
  minutes: z.number().int().min(1).max(60), cover: file.nullable(), eventSlug: optionalLine, seo, body: text("Story", 60_000),
});

export const faqSchema = z.object({ topic: z.enum(["money", "items", "vol", "trust", "cele"]), q: text("Question"), a: text("Answer", 3000), needs80G: z.boolean().optional() });

export const pollSchema = z.object({
  id: slug, question: text("Question", 400), closesOn: day("Closing date"),
  options: z.array(z.object({ key: slug, label: text("Option", 80), offlineVotes: count })).min(2, "Add at least two options").max(8),
});

const link = line(500).refine((v) => !v || v.startsWith("/") || v.startsWith("https://"), "Links start with / or https://");
const optionalFile = z.union([z.literal(""), file]);
export const siteSchema = z.object({
  name: need("NGO name", 80), initials: need("Initials", 3), regNo: line(80), has80G: z.boolean(), no80G: line(80), pan: line(20), addressLine: line(), city: line(80), areas: optionalText(60), phone: line(40), email: line(120),
  whatsapp: line(20).transform((v) => v.replace(/\D/g, "")).refine((v) => !v || v.length >= 11, "WhatsApp: include the country code, e.g. 919800000000"),
  mapEmbedUrl: line(1000).refine((v) => !v || v.startsWith("https://www.google.com/maps/embed"), "Map: paste the address from Google Maps → Share → Embed a map (the part inside src)"),
  social: z.array(z.string().trim().regex(/^https:\/\/\S+$/, "Social pages: paste the full link, starting with https://").max(300)).max(10),
  // People often paste the whole tag; keep only the code.
  googleVerification: line(300).transform((v) => /content="([^"]+)"/.exec(v)?.[1] ?? v).refine((v) => /^[\w-]*$/.test(v), "Search Console code: paste the HTML tag Google gives you"),
  salariesPaid: money, announcement: optionalText(160), announcementLink: link, heroPhoto: optionalFile, teamPhoto: optionalFile, aboutTitle: text("About title", 120), aboutIntro: text("About text", 1500),
  team: z.array(z.object({ name: need("Team member name", 80), role: text("Role", 80), bio: optionalText(300), photo: optionalFile })).max(30),
  documents: z.array(z.object({ title: text("Document title", 120), note: line(120), href: z.union([z.literal(""), file]), only80G: z.boolean().optional() })).max(30),
  policyUpdated: line(40), policyIsDraft: z.boolean(), policy: z.array(z.object({ title: text("Policy heading", 120), body: text("Policy text", 5000) })).max(30),
});

export const firstError = (e: z.ZodError) => {
  const i = e.issues[0];
  return i.message.startsWith("Invalid") || i.message.startsWith("Too") ? `${i.path.join(" › ")}: ${i.message}` : i.message;
};
