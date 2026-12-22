"use client";

import { createContext, use, type ReactNode } from "react";

/** The few NGO details that forms in the browser need. */
export type PublicSite = { name: string; has80G: boolean };
const SiteContext = createContext<PublicSite>({ name: "", has80G: false });
export const useSite = () => use(SiteContext);
export const SiteProvider = ({ site, children }: { site: PublicSite; children: ReactNode }) => <SiteContext value={site}>{children}</SiteContext>;
