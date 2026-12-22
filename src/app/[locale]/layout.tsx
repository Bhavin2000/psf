import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { StaffBar } from "@/components/admin/staff-bar";
import { Analytics } from "@/components/analytics";
import { AuthProvider } from "@/components/auth/auth-provider";
import { SiteProvider } from "@/components/site-provider";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { config } from "@/config/site";
import { getSite } from "@/lib/site";
import { routing } from "@/i18n/routing";
import "../globals.css";

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const t = await getTranslations("meta");
  return { metadataBase: new URL(config.url), title: { default: `${site.name} · ${t("tagline")}`, template: `%s · ${site.name}` }, description: t("description"), ...(site.googleVerification && { verification: { google: site.googleVerification } }) };
}
export const viewport: Viewport = { themeColor: "#16231b" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  const [locale, all] = await Promise.all([getLocale(), getMessages()]);
  // Text used only on the server stays there.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { emails, policy, about, home, meta, seo, footer, track, ...messages } = all;
  return (
    <html data-scroll-behavior="smooth" lang={locale}>
      <body className="flex min-h-dvh flex-col antialiased">
        <NextIntlClientProvider messages={messages}>
          <SiteProvider site={{ name: site.name, has80G: site.has80G }}>
          <AuthProvider>
            <Header />
            <main id="main" className="flex flex-1 flex-col">{children}</main>
            <Footer />
            <Analytics />
            <StaffBar />
          </AuthProvider>
          </SiteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
