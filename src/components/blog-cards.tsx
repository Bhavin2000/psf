import { getLocale, getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import type { Post } from "@/content/posts";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { longDate } from "@/lib/format";
import { Photo } from "./ui/primitives";

export const CategoryLabel = ({ children }: { children: React.ReactNode }) => <span className="text-xs font-extrabold uppercase tracking-[.06em] text-brand">{children}</span>;
const Cover = ({ post, className, sizes }: { post: Post; className: string; sizes: string }) => <ViewTransition name={`post-${post.slug}`} share="morph" default="none"><Photo src={post.cover} alt={pick(post.title, "en")} label="Story photo" className={className} sizes={sizes} /></ViewTransition>;

export async function FeaturedPost({ post }: { post: Post }) {
  const [t, locale] = await Promise.all([getTranslations("blog"), getLocale()]);
  return (
    <Link prefetch href={`/blog/${post.slug}`} className="grid overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-lg lg:grid-cols-[7fr_5fr]">
      <Cover post={post} className="aspect-[16/10]" sizes="(width >= 64rem) 660px, 100vw" />
      <div className="flex flex-col justify-center gap-2.5 p-4.5 lg:gap-3 lg:p-9"><CategoryLabel>{t(post.category)}</CategoryLabel><h2 className="text-[22px] font-extrabold leading-tight tracking-tight lg:text-3xl">{pick(post.title, locale)}</h2><p className="text-[15px] leading-normal text-soft lg:text-base">{pick(post.excerpt, locale)}</p><span className="text-[13px] text-mute lg:text-sm">{post.author} · {longDate(post.date, locale)} · {t("minutes", { n: post.minutes })}</span></div>
    </Link>
  );
}

/** A row with a small photo on phones, a card on desktop. */
export async function SmallPost({ post }: { post: Post }) {
  const [t, locale] = await Promise.all([getTranslations("blog"), getLocale()]);
  return (
    <Link prefetch href={`/blog/${post.slug}`} className="flex h-full gap-3.5 lg:flex-col lg:gap-0 lg:overflow-hidden lg:rounded-[18px] lg:border lg:border-line lg:bg-white lg:transition-shadow lg:hover:shadow-lg">
      <Cover post={post} className="aspect-square !w-24 shrink-0 rounded-[14px] lg:aspect-[16/10] lg:!w-full lg:rounded-none" sizes="(width >= 64rem) 280px, 96px" />
      <div className="flex flex-col gap-1.5 lg:gap-2 lg:p-5"><CategoryLabel>{t(post.category)}</CategoryLabel><h3 className="text-base font-extrabold leading-snug lg:text-[19px]">{pick(post.title, locale)}</h3><span className="text-[13px] text-mute">{longDate(post.date, locale)} · {t("minutes", { n: post.minutes })}</span></div>
    </Link>
  );
}
