import { cacheLife, cacheTag } from "next/cache";
import { defaultSite, type Site } from "@/config/site";
import { buildingWithoutDb } from "./build-phase";
import { getDb } from "./db";

/** NGO details as saved in /admin/settings, on top of the starting values in config/site.ts. */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("max");
  cacheTag("site");
  if (buildingWithoutDb) return defaultSite;
  const row = await (await getDb()).query.settings.findFirst({ where: (t, { eq }) => eq(t.key, "site") });
  return { ...defaultSite, ...(row?.value as Partial<Site> | undefined) };
}
