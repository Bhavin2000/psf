import { z } from "zod";
import { config } from "@/config/site";

// Used by the forms in the browser and again on the server. Messages are keys in messages/*.json → errors.
const name = z.string().trim().min(2, "name").max(80, "name");
const email = z.string().trim().toLowerCase().pipe(z.email("email")).pipe(z.string().max(200, "email"));
const phone = z.string().trim().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "phone"));
const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const text = (max: number) => z.preprocess(blankToUndefined, z.string().trim().max(max, "tooLong").optional());

export const display = z.enum(["name", "anonymous"]);
export const locale = z.enum(["en", "hi", "mr"]);

export const donationSchema = z
  .object({
    eventSlug: z.string().max(80).nullable(),
    amount: z.number("amount").int("amount").min(config.minDonation, "amountMin").max(config.maxDonation, "amountMax"),
    name,
    email,
    phone: z.preprocess(blankToUndefined, phone.optional()),
    pan: z.preprocess((v) => (typeof v === "string" ? blankToUndefined(v.toUpperCase().trim()) : v), z.string().regex(/^[A-Z]{5}\d{4}[A-Z]$/, "pan").optional()),
    address: text(300),
    display,
    message: text(500),
    lang: locale,
  })
  .refine((d) => !d.pan || (d.address?.length ?? 0) >= 8, { path: ["address"], message: "address" });
export type DonationInput = z.input<typeof donationSchema>;

export const pledgeSchema = z
  .object({
    eventSlug: z.string().max(80),
    items: z.array(z.object({ key: z.string().max(60), qty: z.number().int().min(1).max(1000) })).min(1, "itemsNone").max(20),
    mode: z.enum(["dropoff", "pickup"]),
    pickupAddress: text(300),
    name,
    email,
    phone,
    display,
    lang: locale,
  })
  .refine((d) => d.mode === "dropoff" || (d.pickupAddress?.length ?? 0) >= 8, { path: ["pickupAddress"], message: "address" });
export type PledgeInput = z.input<typeof pledgeSchema>;

export const volunteerSchema = z.object({
  eventSlug: z.string().max(80),
  roles: z.array(z.enum(["pack", "hand", "photo", "crowd"])).min(1, "rolesNone"),
  shift: z.enum(["full", "half"]),
  display,
  lang: locale,
});
export type VolunteerInput = z.input<typeof volunteerSchema>;

export const celebrateSchema = z.object({
  occasion: z.enum(["bday", "anni", "mem", "other"]),
  forWhom: name,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date"),
  cause: z.enum(["food", "school", "warm", "vote"]),
  area: text(120),
  message: text(1000),
  startAmount: z.number().int().min(config.minDonation, "amountMin").max(config.maxDonation, "amountMax").nullable(),
  lang: locale,
});
export type CelebrateInput = z.input<typeof celebrateSchema>;

export const contactSchema = z.object({
  name,
  phone,
  area: text(120),
  interests: z.array(z.enum(["days", "photo", "social", "teach"])).min(1, "interestsNone"),
});
export type ContactInput = z.input<typeof contactSchema>;

export const profileSchema = z.object({ name, city: text(80), phone: z.preprocess(blankToUndefined, phone.optional()) });

/** { field: "messageKey" } from a failed parse */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return out;
}
