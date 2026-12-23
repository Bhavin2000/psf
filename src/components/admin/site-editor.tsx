"use client";

import { useState } from "react";
import type { Site } from "@/config/site";
import { saveSite } from "@/lib/admin/content";
import { Tabs } from "../ui/form";
import { useAction } from "./action";
import { FileInput, LangText, Line, List, Num, Tick } from "./fields";
import { SaveBar } from "./save-bar";
import { Box } from "./ui";

const tabs = [["org", "NGO & contact"], ["bar", "Top bar & photos"], ["about", "About & team"], ["docs", "Documents"], ["policy", "Privacy & refunds"], ["google", "Google"]] as const;

export function SiteEditor({ initial }: { initial: Site }) {
  const [s, setS] = useState(initial);
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("org");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  const up = (p: Partial<Site>) => { setS({ ...s, ...p }); setDirty(true); setSaved(false); };
  const line = (k: "name" | "initials" | "regNo" | "no80G" | "pan" | "addressLine" | "city" | "phone" | "email" | "whatsapp" | "mapEmbedUrl", label: string, hint?: string) => <Line label={label} hint={hint} value={s[k]} onChange={(v) => up({ [k]: v })} />;
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Sections" value={tab} onChange={setTab} tabs={tabs.map(([value, label]) => ({ value, label }))} />
      {tab === "org" && <>
        <Box title="NGO"><div className="grid gap-4 lg:grid-cols-2">{line("name", "Name")}{line("initials", "Initials in the logo", "Up to 3 letters")}{line("regNo", "Registration number")}{line("pan", "NGO's PAN", "Printed on receipts")}</div>
          <Tick label="We have a valid 80G registration" checked={s.has80G} onChange={(has80G) => up({ has80G })} hint="Turn off and the site stops mentioning 80G, asking for PAN and printing 80G text on receipts. Also check the texts under Privacy & refunds." />
          {s.has80G && <div className="grid gap-4 lg:grid-cols-2">{line("no80G", "80G number")}</div>}
        </Box>
        <Box title="Contact"><div className="grid gap-4 lg:grid-cols-2">{line("phone", "Phone")}{line("email", "Email")}{line("whatsapp", "WhatsApp number", "With country code, e.g. 919800000000. Empty hides the WhatsApp buttons.")}{line("addressLine", "Address")}{line("city", "City")}{line("mapEmbedUrl", "Map", "Google Maps → Share → Embed a map → copy only the address inside src")}</div></Box>
      </>}
      {tab === "google" && <Box title="Google" note="These don't show on the site. They help Google understand who and where you are.">
        <LangText label="Areas you work in" hint="Goes into page titles, e.g. “Volunteer in Nallasopara and Virar”. Keep it to one or two places." value={s.areas} onChange={(areas) => up({ areas })} />
        <List<string> label="Your social pages" hint="Instagram, Facebook, YouTube, LinkedIn" items={s.social} add="Add page" blank={() => ""} onChange={(social) => up({ social })}>{(v, set) => <Line label="Link" placeholder="https://www.instagram.com/…" value={v} onChange={set} />}</List>
        <Line label="Search Console code" value={s.googleVerification} onChange={(googleVerification) => up({ googleVerification })} hint="Google Search Console → Add property → URL prefix → HTML tag. Paste the tag, save, then press Verify there." />
      </Box>}
      {tab === "bar" && <Box title="Top bar & photos" note="Leave the top bar empty to promote the next drive by itself."><LangText label="Top bar text" value={s.announcement} onChange={(announcement) => up({ announcement })} /><Line label="Top bar link" placeholder="/events/school-kit-drive" value={s.announcementLink} onChange={(announcementLink) => up({ announcementLink })} />
        <div className="grid gap-4 lg:grid-cols-2"><FileInput label="Home page photo" value={s.heroPhoto || null} onChange={(v) => up({ heroPhoto: v ?? "" })} /><FileInput label="Team photo" value={s.teamPhoto || null} onChange={(v) => up({ teamPhoto: v ?? "" })} /></div></Box>}
      {tab === "about" && <Box title="About & team"><LangText label="Heading" value={s.aboutTitle} onChange={(aboutTitle) => up({ aboutTitle })} /><LangText label="Your story" rows={4} value={s.aboutIntro} onChange={(aboutIntro) => up({ aboutIntro })} /><Num className="max-w-xs" label="Paid as salaries so far (₹)" value={s.salariesPaid} onChange={(salariesPaid) => up({ salariesPaid })} />
        <List label="Team" items={s.team} add="Add person" blank={() => ({ name: "", role: { en: "" }, bio: { en: "" }, photo: "" })} onChange={(team) => up({ team })}>{(m, set) => <div className="grid gap-3 lg:grid-cols-2"><Line label="Name" value={m.name} onChange={(name) => set({ ...m, name })} /><LangText label="Role" value={m.role} onChange={(role) => set({ ...m, role })} /><LangText label="One line about them" value={m.bio} onChange={(bio) => set({ ...m, bio })} /><FileInput label="Photo" value={m.photo || null} onChange={(v) => set({ ...m, photo: v ?? "" })} /></div>}</List></Box>}
      {tab === "docs" && <Box title="Documents" note="A document shows on the site once it has a file."><List<Site["documents"][number]> label="" items={s.documents} add="Add document" blank={() => ({ title: { en: "" }, note: "", href: "" })} onChange={(documents) => up({ documents })}>{(d, set) => <div className="grid gap-3 lg:grid-cols-2"><LangText label="Title" value={d.title} onChange={(title) => set({ ...d, title })} /><Line label="Note" placeholder="Reg. no. …" value={d.note} onChange={(note) => set({ ...d, note })} /><FileInput pdf label="File" value={d.href || null} onChange={(v) => set({ ...d, href: v ?? "" })} /><Tick label="Only while 80G is on" checked={!!d.only80G} onChange={(only80G) => set({ ...d, only80G })} /></div>}</List></Box>}
      {tab === "policy" && <Box title="Privacy & refunds"><div className="grid gap-4 lg:grid-cols-2"><Line label="Last updated" placeholder="22 Dec 2026" value={s.policyUpdated} onChange={(policyUpdated) => up({ policyUpdated })} /><Tick label="Show the “sample text” warning" checked={s.policyIsDraft} onChange={(policyIsDraft) => up({ policyIsDraft })} hint="Untick once your CA or lawyer has checked it" /></div>
        <List label="Sections" items={s.policy} add="Add section" blank={() => ({ title: { en: "" }, body: { en: "" } })} onChange={(policy) => up({ policy })}>{(p, set) => <><LangText label="Heading" value={p.title} onChange={(title) => set({ ...p, title })} /><LangText label="Text" rows={4} value={p.body} onChange={(body) => set({ ...p, body })} /></>}</List></Box>}
      <SaveBar dirty={dirty} busy={busy} error={error} saved={saved} onSave={() => run(() => saveSite(s), () => { setDirty(false); setSaved(true); })} label="Save & publish" />
    </div>
  );
}
