"use client";

import dynamic from "next/dynamic";
import { createContext, use, useState, type ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import { useDrawer } from "../ui/drawer";

const LoginDrawer = dynamic(() => import("./login-drawer"), { ssr: false });

const AuthContext = createContext<(onDone?: () => void) => void>(() => {});

/** Opens the login pop-up from anywhere. Runs onDone once signed in; without one, goes to My donations. */
export const useLogin = () => use(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const drawer = useDrawer();
  const router = useRouter();
  const [job, setJob] = useState<{ run?: () => void }>({});
  return (
    <AuthContext value={(run) => { setJob({ run }); drawer.show(); }}>
      {children}
      {drawer.used && (
        <LoginDrawer key={drawer.count} open={drawer.open} onClose={drawer.hide}
          onDone={() => { drawer.hide(); if (job.run) job.run(); else { router.push("/account"); router.refresh(); } }} />
      )}
    </AuthContext>
  );
}
