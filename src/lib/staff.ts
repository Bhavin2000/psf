import "server-only";
import { redirect } from "next/navigation";
import { getUser, type SessionUser } from "./auth";

const rank = { donor: 0, volunteer: 1, editor: 2, admin: 3 } as const;
export type Role = keyof typeof rank;
export const roles = Object.keys(rank) as Role[];
export const atLeast = (role: string | null | undefined, min: Role) => (rank[role as Role] ?? 0) >= rank[min];

/** The signed-in person when they have at least this role, otherwise null. */
export async function staff(min: Role): Promise<SessionUser | null> {
  const user = await getUser();
  return user && atLeast(user.role, min) ? user : null;
}

/** First line of every admin page. The layout alone is not enough: Next.js renders pages separately. */
export async function requirePage(min: Role) {
  return (await staff(min)) ?? redirect("/admin");
}

/** First line of every admin action. Hidden buttons are never the protection. */
export async function requireRole(min: Role) {
  const user = await staff(min);
  if (!user) throw new Error("Not allowed");
  return user;
}

/** Editors see enough to recognise someone, admins see everything. */
export const maskEmail = (v: string) => v.replace(/^(.{2}).*(@.*)$/, "$1•••$2");
export const maskPhone = (v: string) => `••••••${v.slice(-4)}`;
export const maskPan = (v: string) => `${v.slice(0, 5)}••••${v.slice(-1)}`;
