"use client";

import { useState } from "react";
import Markdown from "react-markdown";
import type { Post } from "@/content/posts";
import { deletePost, savePost } from "@/lib/admin/content";
import { uploadFile } from "@/lib/client/upload";
import { buttonClass } from "../ui/button";
import { ActionButton, useAction } from "./action";
import { FileInput, LangText, Line, Num, Pick, toSlug } from "./fields";
import { leaveTo, SaveBar } from "./save-bar";
import { SeoBox, Untranslated } from "./seo-box";
import { Box } from "./ui";

type When = "draft" | "now" | "later";
/** For a datetime-local input, in India time wherever the editor is. */
const toInput = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3600e3).toISOString().slice(0, 16);

export function PostEditor({ initial, status, publishAt, isNew, events, scheduled, ngo }: { ngo: string; initial: Post; status: "draft" | "published"; publishAt: string; isNew: boolean; events: [string, string][]; scheduled: boolean }) {
  const [p, setP] = useState(initial);
  const [when, setWhen] = useState<When>(status === "draft" ? "draft" : scheduled ? "later" : "now");
  const [at, setAt] = useState(toInput(publishAt));
  const [dirty, setDirty] = useState(isNew);
  const [saved, setSaved] = useState(false);
  const [ownSlug, setOwnSlug] = useState(false);
  const [lang, setLang] = useState<"en" | "hi" | "mr">("en");
  const { busy, error, run, setError } = useAction();
  const touch = () => { setDirty(true); setSaved(false); };
  const up = (x: Partial<Post>) => { setP({ ...p, ...x }); touch(); };
  const body = p.body[lang] ?? "";

  const save = () => run(
    () => savePost({ ...p, minutes: Math.max(1, p.minutes) }, when === "draft" ? "draft" : "published", when === "later" ? `${at}:00+05:30` : when === "now" && status === "published" && !scheduled ? publishAt : new Date().toISOString(), isNew),
    () => { setDirty(false); setSaved(true); if (isNew) leaveTo(`/admin/blog/${p.slug}`); },
  );
  const addPhoto = async (f?: File) => {
    if (!f) return;
    try { up({ body: { ...p.body, [lang]: `${body}\n\n![Describe the photo](${await uploadFile(f)})\n` } }); } catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
  };

  return (
    <div className="flex flex-col gap-4">
      <Untranslated texts={{ title: p.title, story: p.body }} />
      <Box title="Story details">
        <div className="grid gap-4 lg:grid-cols-2">
          <LangText label="Title" value={p.title} onChange={(title) => up({ title, ...(isNew && !ownSlug && { slug: toSlug(title.en) }) })} />
          <Line label="Web address" value={p.slug} disabled={!isNew} onChange={(slug) => { setOwnSlug(true); up({ slug }); }} hint={`/blog/${p.slug || "…"}`} />
          <LangText className="lg:col-span-2" label="Short summary" rows={2} value={p.excerpt} onChange={(excerpt) => up({ excerpt })} />
          <Pick label="Category" value={p.category} onChange={(category) => up({ category })} options={[["drive", "Drive stories"], ["vol", "Volunteer voices"], ["upd", "Updates"]]} />
          <Pick label="About this drive" value={p.eventSlug ?? ""} onChange={(eventSlug) => up({ eventSlug })} options={[["", "No drive"], ...events]} hint="Adds the drive's numbers and a link under the story" />
          <Line label="Author" value={p.author} onChange={(author) => up({ author })} />
          <Line label="Date shown" type="date" value={p.date} onChange={(date) => up({ date })} />
          <Num label="Minutes to read" value={p.minutes} onChange={(minutes) => up({ minutes })} />
          <FileInput label="Main photo" value={p.cover} onChange={(cover) => up({ cover })} />
        </div>
      </Box>
      <Box title="Story" note="## makes a heading, > a quote, **bold**, - a list. Leave an empty line between paragraphs.">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Language" className="flex gap-0.5 rounded-lg bg-sand p-0.5">{([["en", "English"], ["hi", "हिन्दी"], ["mr", "मराठी"]] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={lang === k} onClick={() => setLang(k)} className="min-h-9 rounded-md px-3 text-[13px] font-bold text-mute aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm">{n}{!p.body[k]?.trim() && " · empty"}</button>)}</div>
          <label className="flex min-h-9 cursor-pointer items-center rounded-full border border-field px-3.5 text-[13px] font-bold hover:border-ink"><input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = ""; }} />Add photo</label>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea aria-label="Story text" lang={lang} value={body} onChange={(e) => up({ body: { ...p.body, [lang]: e.target.value } })} className="field min-h-120 resize-y py-3 !text-[15px] leading-relaxed" />
          <div aria-label="Preview" className="max-h-160 overflow-y-auto rounded-xl bg-canvas p-4 leading-relaxed [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:pl-3 [&_blockquote]:font-bold [&_h2]:text-xl [&_h2]:font-extrabold [&_img]:rounded-lg [&_ul]:list-disc [&_ul]:pl-5 [&>*+*]:mt-3"><Markdown>{body.replace(/\]\(placeholder\)/g, "]()") || "*The preview appears here.*"}</Markdown></div>
        </div>
      </Box>
      <SeoBox value={p.seo} onChange={(seo) => up({ seo })} title={p.title} description={p.excerpt} path={`/blog/${p.slug}`} ngo={ngo} />
      <SaveBar dirty={dirty} busy={busy} error={error} saved={saved} onSave={save} label={{ draft: "Save draft", now: "Save & publish", later: "Schedule" }[when]}>
        <select aria-label="When to publish" value={when} onChange={(e) => { setWhen(e.target.value as When); touch(); }} className="field !min-h-11 !w-auto !text-sm"><option value="draft">Keep as draft</option><option value="now">Publish now</option><option value="later">Publish later</option></select>
        {when === "later" && <input type="datetime-local" aria-label="Publish at, India time" value={at} onChange={(e) => { setAt(e.target.value); touch(); }} className="field !min-h-11 !w-auto !text-sm" />}
        {!isNew && <a href={`/admin/preview/post/${p.slug}`} target="_blank" className={buttonClass({ variant: "secondary" })}>Preview</a>}
        {!isNew && <ActionButton size="md" confirm="Delete this story?" action={async () => { const r = await deletePost(p.slug); if (r.ok) { setDirty(false); leaveTo("/admin/blog"); } return r; }}>Delete</ActionButton>}
      </SaveBar>
    </div>
  );
}
