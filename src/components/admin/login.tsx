/* eslint-disable @next/next/no-html-link-for-pages -- the website has its own root layout, so this is a full page load anyway */
"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/client/auth";
import { useLogin } from "../auth/auth-provider";
import { Button, buttonClass } from "../ui/button";

export function AdminLogin({ signedInAs, volunteer }: { signedInAs?: string; volunteer: boolean }) {
  const login = useLogin();
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-dvh max-w-105 flex-col items-center justify-center gap-3.5 px-5 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">Admin</h1>
      {signedInAs ? (
        <><p className="text-soft">{signedInAs} doesn&apos;t have access to the admin panel. Ask an admin to give this account the editor or admin role, then log in again.</p>
          {volunteer && <a href="/en/field" className={buttonClass()}>Open the field page</a>}
          <Button variant="secondary" onClick={async () => { await authClient.signOut(); router.refresh(); }}>Log out</Button></>
      ) : <><p className="text-soft">For the NGO&apos;s team.</p><Button size="lg" onClick={() => login(() => router.refresh())}>Log in</Button></>}
      <a href="/en" className="min-h-11 content-center text-sm font-bold text-brand">Back to the website</a>
    </main>
  );
}
