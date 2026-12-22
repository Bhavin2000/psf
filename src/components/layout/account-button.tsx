"use client";

import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient, currentSession } from "@/lib/client/auth";
import { initials } from "@/lib/format";
import { useLogin } from "../auth/auth-provider";
import { User } from "../ui/icons";
import { Avatar } from "../ui/primitives";

const shape = "flex h-11 items-center gap-2 rounded-full text-[15px] font-bold max-lg:w-11 max-lg:justify-center";

/** Filled in by the browser, so the page itself stays the same for everyone and can be cached. */
export function AccountButton() {
  const t = useTranslations("nav");
  const login = useLogin();
  const router = useRouter();
  const session = authClient.useSession();
  const { data } = session;
  if (data)
    return (
      <Link href="/account" aria-label={t("account")} className={`${shape} lg:px-2`}>
        <Avatar text={initials(data.user.name || data.user.email)} className="size-11 text-[13px] lg:size-9" /><span className="hidden lg:inline">{(data.user.name || data.user.email).split(/[\s@]/)[0]}</span>
      </Link>
    );
  return (
    <button type="button" onClick={async () => ((await currentSession(session)) ? router.push("/account") : login())} aria-label={t("login")} className={`${shape} max-lg:bg-sand lg:px-3.5 lg:hover:bg-sand`}>
      <User size={21} /><span className="hidden whitespace-nowrap lg:inline">{t("login")}</span>
    </button>
  );
}
