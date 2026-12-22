"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";

/** While a payment is being confirmed, asks the server again every few seconds for up to two minutes. */
export function ConfirmWatcher() {
  const router = useRouter();
  useEffect(() => {
    let left = 40;
    const id = setInterval(() => (left-- > 0 ? router.refresh() : clearInterval(id)), 3000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
