import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { count, countDistinct, eq } from "drizzle-orm";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { Skeleton } from "@/components/ui/primitives";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AdminLogin } from "@/components/admin/login";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { celebrationRequests, contactMessages, itemPledges, submissions } from "@/lib/db/schema";
import { getSite } from "@/lib/site";
import { atLeast } from "@/lib/staff";
import en from "@/messages/en.json";
import "../globals.css";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

async function waiting() {
  const db = await getDb();
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0].n;
  const [a, p, c, m] = await Promise.all([
    n(db.select({ n: count() }).from(submissions).where(eq(submissions.status, "pending"))), n(db.select({ n: countDistinct(itemPledges.groupId) }).from(itemPledges).where(eq(itemPledges.status, "pledged"))),
    n(db.select({ n: count() }).from(celebrationRequests).where(eq(celebrationRequests.status, "submitted"))), n(db.select({ n: count() }).from(contactMessages).where(eq(contactMessages.handled, false))),
  ]);
  return { "/admin/approvals": a, "/admin/pledges": p, "/admin/celebrations": c, "/admin/messages": m };
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <NextIntlClientProvider locale="en" timeZone="Asia/Kolkata" messages={en}>
          <AuthProvider><Suspense fallback={<div className="p-8"><Skeleton className="h-40" /></div>}><Shell>{children}</Shell></Suspense></AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function Shell({ children }: { children: ReactNode }) {
  const [user, site] = await Promise.all([getUser(), getSite()]);
  if (!user || !atLeast(user.role, "editor")) return <AdminLogin signedInAs={user?.email} volunteer={user?.role === "volunteer"} />;
  return (
    <div className="lg:flex">
      <AdminNav name={user.name || user.email} email={user.email} isAdmin={user.role === "admin"} badges={await waiting()} ngo={site.name} />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-8 lg:px-8 lg:pt-7">{children}</main>
    </div>
  );
}
