import { SiteEditor } from "@/components/admin/site-editor";
import { PageHead } from "@/components/admin/ui";
import { getSite } from "@/lib/site";
import { requirePage } from "@/lib/staff";

export const instant = false;
export const metadata = { title: "NGO details" };
export default async function SettingsAdmin() {
  await requirePage("editor");
  return <><PageHead title="NGO details" intro="Name, contact, team, documents and policies. Anything left empty is not shown on the site." /><SiteEditor initial={await getSite()} /></>;
}
