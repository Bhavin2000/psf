import { getLocale, getTranslations } from "next-intl/server";
import { FeaturedPost, SmallPost } from "@/components/blog-cards";
import { BlogFilter } from "@/components/forms/blog-filter";
import { WhatsAppChat } from "@/components/whatsapp-chat";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/primitives";
import { getSite } from "@/lib/site";
import { categories } from "@/content/posts";
import { getPosts } from "@/lib/content";
import { pageMeta, seoTitle } from "@/lib/meta";

export async function generateMetadata() {
  const [t, locale] = await Promise.all([getTranslations("blog"), getLocale()]);
  return pageMeta(locale, "/blog", await seoTitle("blog"), t("intro"));
}

export default async function BlogPage() {
  const site = await getSite();
  const [t, posts] = await Promise.all([getTranslations("blog"), getPosts()]);
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <BlogFilter categories={categories} cards={posts.map((p) => ({ slug: p.slug, category: p.category, featured: <FeaturedPost post={p} />, small: <SmallPost post={p} /> }))} />
      <section className="wrap pb-8 pt-8 lg:pb-16">
        <div className="flex flex-col gap-3 rounded-[22px] border border-line bg-white p-5 lg:flex-row lg:items-center lg:gap-6 lg:px-10 lg:py-8">
          <div className="flex flex-1 flex-col gap-1.5"><b className="text-lg font-extrabold lg:text-[22px]">{t("waTitle")}</b><span className="text-[15px] text-soft">{t("waBody")}</span></div>
          {site.whatsapp ? <WhatsAppChat>{t("waCta")}</WhatsAppChat> : <ButtonLink href="/volunteer">{t("waCta")}</ButtonLink>}
        </div>
      </section>
    </>
  );
}
