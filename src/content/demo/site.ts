import { defaultSite, type Site } from "@/config/site";

/** Used by `npm run db:seed` while the NGO details are still untouched, so that 80G receipts can be tried. */
export const demoSite: Site = { ...defaultSite, name: "[Your NGO]", initials: "YN", regNo: "[REG NO.]", has80G: true, no80G: "[80G NO.]", pan: "[NGO PAN]", addressLine: "[Address line]", city: "[City]", phone: "[+91 XXXXX XXXXX]", email: "[hello@yourngo.org]" };
