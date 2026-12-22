"use client";

import dynamic from "next/dynamic";
import { authClient } from "@/lib/client/auth";

const Bar = dynamic(() => import("./staff-bar-inner"), { ssr: false });

/** Editors get an "Edit this page" button on the public site. Nobody else downloads its code. */
export function StaffBar() {
  const { data } = authClient.useSession();
  const role = data?.user.role;
  return role === "editor" || role === "admin" || role === "volunteer" ? <Bar role={role} /> : null;
}
