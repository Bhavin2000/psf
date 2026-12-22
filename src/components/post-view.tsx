import { getLocale, getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import Markdown from "react-markdown";
import type { Post } from "@/content/posts";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { getEvent, getFeaturedEvent, getPosts, spentOn } from "@/lib/content";
import { longDate, rupees } from "@/lib/format";
import { ReadMarker } from "./analytics";
import { CategoryLabel } from "./blog-cards";
import { NextDriveCard } from "./event/event-card";
import { BackLink, Photo } from "./ui/primitives";
import { CopyLink, WhatsAppShare } from "./ui/share";

/** A whole story page. Used by the public page and by the preview in /admin. */
export async function PostView({ post }: { post: Post }) {
  const [t, c, locale, all, next, event] = await Promise.all([getTranslations("blog"), getTranslations("common"), getLocale(), getPosts(), getFeaturedEvent(), post.eventSlug ? getEvent(post.eventSlug) : null]);
  const title = pick(post.title, locale);
  const other = all.find((p) => p.slug !== post.slug);
  const share = { text: title, path: `/${locale}/blog/${post.slug}` };
  const box = "flex rounded-[18px] border border-line bg-white p-4.5 lg:p-5";
  return (
    <>
      <article className="bg-white">
        <div className="wrap flex flex-col items-center gap-5 pb-8 pt-2 lg:gap-7 lg:pb-16 lg:pt-4">
          <header className="flex w-full max-w-190 flex-col gap-3 lg:gap-4">
            <BackLink href="/blog">{t("allStories")}</BackLink>
            <CategoryLabel>{t(post.category)}</CategoryLabel>
            <h1 className="text-[30px] font-extrabold leading-[1.15] tracking-tight lg:text-[46px]">{title}</h1>
            <div className="flex items-center gap-3">
              <Photo alt="" label={c("photo")} className="size-10 !w-10 shrink-0 rounded-full !p-0 text-[9px] lg:size-12 lg:!w-12" />
              <span className="flex flex-1 flex-col gap-0.5"><b className="text-[15px]">{post.author}</b><span className="text-sm text-mute">{longDate(post.date, locale)} · {t("minutes", { n: post.minutes })}</span></span>
              <WhatsAppShare {...share} label={c("share")} variant="secondary" size="sm" className="max-lg:hidden" />
            </div>
          </header>
          <ViewTransition name={`post-${post.slug}`} share="morph" default="none"><Photo src={post.cover} alt={title} label="Story photo" priority sizes="(width >= 64rem) 1040px, 100vw" className="aspect-4/3 max-w-260 max-lg:-mx-4 max-lg:w-[calc(100%+32px)] lg:aspect-[2/1] lg:rounded-[22px]" /></ViewTransition>
          <div className="flex w-full max-w-180 flex-col gap-4.5 text-[17px] leading-[1.75] text-[#23292a] lg:gap-5.5 lg:text-[19px]" lang={post.body[locale as "en"] ? locale : "en"}>
            <Markdown components={{
              h2: ({ children }) => <h2 className="mt-3 text-[22px] font-extrabold leading-tight tracking-tight lg:mt-4 lg:text-[27px]">{children}</h2>,
              blockquote: ({ children }) => <blockquote className="my-2 border-l-4 border-brand pl-4.5 text-xl font-bold leading-normal text-brand-ink lg:pl-6 lg:text-[26px]">{children}</blockquote>,
              ul: ({ children }) => <ul className="list-disc pl-6">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-6">{children}</ol>,
              a: ({ href, children }) => <a href={href} className="font-semibold text-brand underline">{children}</a>,
              // A paragraph holding only a photo becomes a figure with a caption.
              p: ({ node, children }) => (node?.children.length === 1 && node.children[0].type === "element" && node.children[0].tagName === "img" ? <>{children}</> : <p>{children}</p>),
              img: ({ src, alt }) => <figure className="flex flex-col gap-2.5"><Photo src={typeof src === "string" && src !== "placeholder" ? src : null} alt={alt ?? ""} label={c("photo")} sizes="(width >= 64rem) 720px, 100vw" className="aspect-[16/11] rounded-2xl" /><figcaption className="text-sm text-mute">{alt}</figcaption></figure>,
            }}>{pick(post.body, locale)}</Markdown>
            <ReadMarker />
          </div>
          {event?.status === "completed" && (
            <div className="flex w-full max-w-180 flex-col gap-3 rounded-[18px] bg-canvas p-4.5 lg:p-6">
              <b className="font-extrabold">{t("numbers")}</b>
              <div className="grid grid-cols-3 gap-3">
                {[[event.peopleHelped, t("families")], [event.offline.volunteers, c("volunteers", { n: event.offline.volunteers }).replace(/^\d+\s*/, "")], [rupees(spentOn(event)), t("ofSpent", { raised: rupees(event.offline.raised) })]].map(([n, l]) => <div key={String(l)} className="flex flex-col gap-0.5"><b className="text-lg font-extrabold text-brand lg:text-[28px]">{n}</b><span className="text-[13px] leading-snug text-soft lg:text-sm">{l}</span></div>)}
              </div>
            </div>
          )}
          <div className="grid w-full max-w-180 grid-cols-2 gap-2.5"><WhatsAppShare {...share} label={c("share")} variant="secondary" /><CopyLink path={share.path} /></div>
        </div>
      </article>
      <section className="wrap grid gap-4 pb-8 pt-6 lg:grid-cols-3 lg:gap-5 lg:pb-16 lg:pt-12">
        {event && <Link href={`/events/${event.slug}`} className={`${box} items-center gap-3.5`}><Photo src={event.cover} alt="" label={c("photo")} sizes="80px" className="size-18 !w-18 shrink-0 rounded-xl text-[11px]" /><span className="flex flex-col gap-1"><CategoryLabel>{t("driveInStory")}</CategoryLabel><b className="text-[17px] font-extrabold">{pick(event.title, locale)}</b><span className="text-[13px] text-mute">{t("driveSub", { donors: c("donors", { n: event.offline.donors }) })}</span></span></Link>}
        {other && <Link href={`/blog/${other.slug}`} className={`${box} flex-col justify-center gap-1.5`}><CategoryLabel>{t(other.category)}</CategoryLabel><b className="text-[17px] font-extrabold leading-snug">{pick(other.title, locale)}</b></Link>}
        {next && <NextDriveCard event={next} title={t("nextStory")} cta={t("support")} />}
      </section>
    </>
  );
}
