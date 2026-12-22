"use client";

import type { ReactNode } from "react";
import { Button, type ButtonStyle } from "../ui/button";
import { useLogin } from "./auth-provider";
import { useRouter } from "@/i18n/navigation";
import { authClient, currentSession } from "@/lib/client/auth";

/** Opens the pop-up, or goes straight to `next` when already signed in. */
export function LoginButton({ children, next = "/account", ...style }: { children: ReactNode; next?: string } & ButtonStyle) {
  const login = useLogin();
  const router = useRouter();
  const session = authClient.useSession();
  const go = () => { router.push(next); router.refresh(); };
  return <Button {...style} onClick={async () => ((await currentSession(session)) ? go() : login(go))}>{children}</Button>;
}
