import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { PostView } from "@/components/post-view";
import { pickSeo } from "@/content/types";
import { getPost, staticSlugs } from "@/lib/content";
import { JsonLd } from "@/components/json-ld";
import { languagesOf, pageMeta } from "@/lib/meta";
import { getSite } from "@/lib/site";
import { postData } from "@/lib/structured-data";

type Props = PageProps<"/[locale]/blog/[slug]">;
// Every known page is prebuilt and prefetched, so it already opens instantly. Only an unknown address has to wait.
export const instant = false;
export const generateStaticParams = () => staticSlugs("posts");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const post = await getPost(slug);
  if (!post) return { title: (await getTranslations("error"))("notFound") };
  return pageMeta(locale, `/blog/${slug}`, pickSeo(post.seo?.title, post.title, locale), pickSeo(post.seo?.description, post.excerpt, locale), { image: post.cover, languages: languagesOf(post.title, post.body), article: { publishedTime: post.date, modifiedTime: post.updatedAt } });
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [site, locale] = await Promise.all([getSite(), getLocale()]);
  return <><JsonLd data={postData(site, post, locale, (await getTranslations("nav"))("blog"))} /><PostView post={post} /></>;
}
