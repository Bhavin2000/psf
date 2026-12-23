import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins/email-otp";
import { and, eq, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { ipHeaders } from "./ip";
import { getDb } from "./db";
import * as schema from "./db/schema";
import { sendCode, sendResetLink } from "./email";
import { isLocal } from "./env";

/**
 * Attach donations and pledges made as a guest to the account with the same email.
 * Only ever called for a verified email, otherwise anyone could claim someone else's history.
 */
async function linkGuestActivity(userId: string) {
  const db = await getDb();
  const [u] = await db.select().from(schema.user).where(eq(schema.user.id, userId));
  if (!u?.emailVerified) return;
  await db.update(schema.donations).set({ userId }).where(and(isNull(schema.donations.userId), eq(schema.donations.donorEmail, u.email)));
  await db.update(schema.itemPledges).set({ userId }).where(and(isNull(schema.itemPledges.userId), eq(schema.itemPledges.email, u.email)));
}

/** The language of the page the request came from, for emails. */
const pageLang = async () => new URL((await headers()).get("referer") ?? "http://x/en").pathname.split("/")[1];

async function create() {
  const secret = process.env.BETTER_AUTH_SECRET || (isLocal ? "local-only-secret-change-me-before-deploying" : undefined);
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required in production.");
  return betterAuth({
    secret,
    // Locally the port can change and you may open the site from a phone on the same Wi-Fi.
    baseURL: process.env.NEXT_PUBLIC_SITE_URL || { allowedHosts: ["localhost:*", "127.0.0.1:*", "192.168.*.*:*"], protocol: "http", fallback: "http://localhost:3000" },
    database: drizzleAdapter(await getDb(), { provider: "pg", schema }),
    user: {
      additionalFields: {
        city: { type: "string", required: false },
        phone: { type: "string", required: false },
        display: { type: ["name", "anonymous"], required: false, defaultValue: "name" },
        // Never settable from the browser.
        role: { type: "string", required: false, defaultValue: "donor", input: false },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => sendResetLink(user.email, url, await pageLang()),
    },
    emailVerification: { autoSignInAfterVerification: true, sendOnSignIn: true },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    advanced: { ipAddress: { ipAddressHeaders: ipHeaders } },
    databaseHooks: {
      session: { create: { after: async (s) => linkGuestActivity(s.userId) } },
    },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 10 * 60,
        allowedAttempts: 5,
        storeOTP: "hashed",
        overrideDefaultEmailVerification: true,
        sendVerificationOTP: async ({ email, otp }) => sendCode(email, otp, await pageLang()),
      }),
      nextCookies(),
    ],
  });
}

const g = globalThis as unknown as { __auth?: ReturnType<typeof create> };
export const getAuth = () =>
  (g.__auth ??= create().catch((e) => {
    g.__auth = undefined;
    throw e;
  }));

/** The signed-in user, or null. Read once per request. */
export const getUser = cache(async () => {
  // Waits for a real visitor, so building or prefetching a page never touches sessions or the database.
  await connection();
  const h = await headers();
  const session = await (await getAuth()).api.getSession({ headers: h });
  return session?.user ?? null;
});
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;
