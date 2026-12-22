"use client";

import { useState } from "react";
import type { EventItem, NgoEvent, Person, RoleKey } from "@/content/types";
import { deleteEvent, saveEvent } from "@/lib/admin/content";
import { rupees } from "@/lib/format";
import { buttonClass } from "../ui/button";
import { Tabs } from "../ui/form";
import { ActionButton, useAction } from "./action";
import { FileInput, LangText, Line, List, Num, PhotoGrid, Pick, Tick, toSlug } from "./fields";
import { leaveTo, SaveBar } from "./save-bar";
import { SeoBox, Untranslated } from "./seo-box";
import { Box } from "./ui";

const tabs = [["details", "Details"], ["help", "Ways to help"], ["photos", "Photos"], ["money", "Money & bills"], ["people", "Given offline"], ["google", "Google"]] as const;
const roleNames: [RoleKey, string][] = [["pack", "Packing"], ["hand", "Handing out"], ["photo", "Photos"], ["crowd", "Crowd help"]];

export function EventEditor({ initial, isNew, version, ngo, onlineRaised = 0 }: { ngo: string; initial: NgoEvent; isNew: boolean; version?: string; onlineRaised?: number }) {
  const [seen, setSeen] = useState(version);
  const [e, setE] = useState(initial);
  const [dirty, setDirty] = useState(isNew);
  const [saved, setSaved] = useState(false);
  const [ownSlug, setOwnSlug] = useState(false);
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("details");
  const { busy, error, run } = useAction();
  const up = (p: Partial<NgoEvent>) => { setE({ ...e, ...p }); setDirty(true); setSaved(false); };
  const spent = e.expenses.reduce((a, x) => a + x.amount, 0);

  const save = () => run(() => saveEvent(e, isNew, seen), (r) => { setSeen(r.version); setDirty(false); setSaved(true); if (isNew) leaveTo(`/admin/events/${e.slug}`); });
  const people = (k: keyof NgoEvent["offline"]["people"], label: string, sub: string) => (
    <List<Person> label={label} hint="An empty name shows as Anonymous supporter." items={e.offline.people[k]} add="Add person" blank={() => ({ name: "", sub: "" })} onChange={(v) => up({ offline: { ...e.offline, people: { ...e.offline.people, [k]: v } } })}>
      {(p, set) => <div className="grid gap-3 lg:grid-cols-2"><Line label="Public name" placeholder="Priya M." value={p.name} onChange={(name) => set({ ...p, name })} />
        {k === "volunteers" ? <Pick label={sub} value={p.sub as RoleKey} onChange={(v) => set({ ...p, sub: v })} options={roleNames} /> : <Line label={sub} value={p.sub} onChange={(v) => set({ ...p, sub: v })} />}</div>}
    </List>
  );

  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Event sections" value={tab} onChange={setTab} tabs={tabs.map(([value, label]) => ({ value, label }))} />
      <Untranslated texts={{ title: e.title, story: e.story }} />
      {tab === "google" && <SeoBox value={e.seo} onChange={(seo) => up({ seo })} title={e.title} description={e.summary} path={`/events/${e.slug}`} ngo={ngo} />}
      {tab === "details" && (
        <Box title="Details">
          <div className="grid gap-4 lg:grid-cols-2">
            <LangText label="Title" value={e.title} onChange={(title) => up({ title, ...(isNew && !ownSlug && { slug: toSlug(title.en) }) })} />
            <Line label="Web address" value={e.slug} disabled={!isNew} onChange={(v) => { setOwnSlug(true); up({ slug: v }); }} hint={isNew ? `Will be /events/${e.slug || "…"}. It can't change later, because people share it.` : `/events/${e.slug}`} />
            <Pick label="Status" value={e.status} onChange={(status) => up({ status })} options={[["draft", "Draft: only the team sees it"], ["upcoming", "Upcoming: taking money, items and volunteers"], ["completed", "Completed: show photos and bills"], ["cancelled", "Cancelled: hidden from the site"]]} />
            <Line label="Date" type="date" value={e.date} onChange={(date) => up({ date })} />
            <Line label="Area" placeholder="Nallasopara" value={e.place} onChange={(place) => up({ place })} />
            <Num label="People helped" value={e.peopleHelped} onChange={(peopleHelped) => up({ peopleHelped })} hint="Counted on the home page once completed" />
            <LangText className="lg:col-span-2" label="Who it helps" hint='Finishes the sentence, e.g. "for 120 children" or "80 families helped"' value={e.audience} onChange={(audience) => up({ audience })} />
            <LangText className="lg:col-span-2" label="Short summary" rows={2} value={e.summary} onChange={(summary) => up({ summary })} />
            <LangText className="lg:col-span-2" label="Story" rows={6} value={e.story} onChange={(story) => up({ story })} />
          </div>
          <List label="Highlights" hint="Two big numbers on a completed drive" items={e.highlights ?? []} add="Add highlight" blank={() => ({ value: { en: "" }, label: { en: "" } })} onChange={(highlights) => up({ highlights })}>
            {(h, set) => <div className="grid gap-3 lg:grid-cols-2"><LangText label="Number" value={h.value} onChange={(value) => set({ ...h, value })} /><LangText label="Label" value={h.label} onChange={(label) => set({ ...h, label })} /></div>}
          </List>
        </Box>
      )}
      {tab === "help" && (
        <>
          <Box title="Money" note="Leave at 0 to hide Give money."><Num className="max-w-xs" label="Goal (₹)" value={e.goal} onChange={(goal) => up({ goal })} /></Box>
          <Box title="Items" note="Pledges made on the website are added to “already promised” by themselves.">
            <List<EventItem> label="Needed items" items={e.items ?? []} add="Add item" blank={() => ({ key: "", name: { en: "" }, needed: 0, alreadyPledged: 0 })} onChange={(items) => up({ items })}>
              {(it, set, i) => <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]"><LangText label="Item" value={it.name} onChange={(name) => set({ ...it, name, key: initial.items?.[i]?.key === it.key && it.key ? it.key : toSlug(name.en) })} /><Num label="Needed" value={it.needed} onChange={(needed) => set({ ...it, needed })} /><Num label="Already promised offline" value={it.alreadyPledged} onChange={(alreadyPledged) => set({ ...it, alreadyPledged })} /></div>}
            </List>
            <div className="grid gap-4 lg:grid-cols-3"><Line label="Drop-off address" value={e.dropOffAddress ?? ""} onChange={(dropOffAddress) => up({ dropOffAddress })} /><Line label="Drop off by" type="date" value={e.dropOffBy ?? ""} onChange={(dropOffBy) => up({ dropOffBy })} /><Line label="Pickup area" placeholder="Virar–Nallasopara" value={e.pickupArea ?? ""} onChange={(pickupArea) => up({ pickupArea })} /></div>
          </Box>
          <Box title="Volunteers" note="Leave spots at 0 to hide Give time.">
            <div className="grid gap-4 lg:grid-cols-3">
              <Num label="Volunteer spots" value={e.volunteerSpots} onChange={(volunteerSpots) => up({ volunteerSpots })} /><Line className="lg:col-span-2" label="Venue" value={e.venue ?? ""} onChange={(venue) => up({ venue })} />
              <Line label="Starts" type="time" value={e.startTime ?? ""} onChange={(startTime) => up({ startTime })} /><Line label="Ends" type="time" value={e.endTime ?? ""} onChange={(endTime) => up({ endTime })} /><Line label="Half-time volunteers leave at" type="time" value={e.halfEndTime ?? ""} onChange={(halfEndTime) => up({ halfEndTime })} />
            </div>
            <div className="grid lg:grid-cols-4">{roleNames.map(([k, n]) => <Tick key={k} label={n} checked={!!e.roles?.includes(k)} onChange={(on) => up({ roles: on ? [...(e.roles ?? []), k] : e.roles?.filter((r) => r !== k) })} />)}</div>
          </Box>
        </>
      )}
      {tab === "photos" && (
        <Box title="Photos" note="Ask before publishing photos of people, and get a parent's consent for children.">
          <div className="grid gap-4 lg:grid-cols-2"><FileInput label="Main photo" value={e.cover} onChange={(cover) => up({ cover })} /><Line label="What the photo shows" value={e.coverAlt} onChange={(coverAlt) => up({ coverAlt })} hint="Read out to people who can't see it" /></div>
          <PhotoGrid label="More photos" value={e.photos} onChange={(photos) => up({ photos })} hint="Shown on completed drives, in this order." />
        </Box>
      )}
      {tab === "money" && (
        <Box title="Money & bills" note={`Raised ${rupees(e.offline.raised + onlineRaised)} · Spent ${rupees(spent)} · Left ${rupees(e.offline.raised + onlineRaised - spent)}`}>
          <List label="Expenses" items={e.expenses} add="Add expense" blank={() => ({ label: { en: "" }, amount: 0 })} onChange={(expenses) => up({ expenses })}>
            {(x, set) => <div className="grid gap-3 lg:grid-cols-[2fr_1fr]"><LangText label="Spent on" value={x.label} onChange={(label) => set({ ...x, label })} /><Num label="Amount (₹)" value={x.amount} onChange={(amount) => set({ ...x, amount })} /></div>}
          </List>
          <PhotoGrid tall label="Bills" value={e.bills} onChange={(bills) => up({ bills })} hint="Cover phone numbers, addresses and signatures before uploading. These are public." />
          <Line className="max-w-xs" label="Photos and bills shared on" type="date" value={e.billsSharedOn ?? ""} onChange={(billsSharedOn) => up({ billsSharedOn })} hint="Completes step 4 of donation tracking" />
        </Box>
      )}
      {tab === "people" && (
        <Box title="Given offline" note="Cash, bank transfers and people who came without using the website. The site adds online numbers on top, so don't count those here.">
          <div className="grid gap-4 lg:grid-cols-4">{([["raised", "Raised (₹)"], ["donors", "Donors"], ["volunteers", "Volunteers"], ["itemGivers", "Item givers"]] as const).map(([k, label]) => <Num key={k} label={label} value={e.offline[k]} onChange={(v) => up({ offline: { ...e.offline, [k]: v } })} />)}</div>
          {people("donors", "Donor names", "City")}{people("volunteers", "Volunteer names", "Role")}{people("items", "Item giver names", "What they gave")}
        </Box>
      )}
      <SaveBar dirty={dirty} busy={busy} error={error} saved={saved} onSave={save} label={e.status === "draft" ? "Save draft" : "Save & publish"}>
        {!isNew && <a href={`/admin/preview/event/${e.slug}`} target="_blank" className={buttonClass({ variant: "secondary" })}>Preview</a>}
        {!isNew && <ActionButton size="md" confirm="Delete this event?" action={async () => { const r = await deleteEvent(e.slug); if (r.ok) { setDirty(false); leaveTo("/admin/events"); } return r; }}>Delete</ActionButton>}
      </SaveBar>
    </div>
  );
}
