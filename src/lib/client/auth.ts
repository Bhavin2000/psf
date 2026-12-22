"use client";

import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** The current session, waiting for the first check if someone clicks before it is done. */
export const currentSession = async (s: { data: unknown; isPending: boolean }) => (s.isPending ? (await authClient.getSession()).data : s.data);

export const authClient = createAuthClient({
  plugins: [
    emailOTPClient(),
    inferAdditionalFields({ user: { city: { type: "string", required: false }, phone: { type: "string", required: false }, display: { type: "string", required: false }, role: { type: "string", required: false, input: false } } }),
  ],
});
