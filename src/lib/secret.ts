import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/** Checks "Authorization: Bearer <secret>". Always false while the secret isn't set. */
export function hasSecret(req: Request, secret: string | undefined) {
  if (!secret || secret.length < 16) return false;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(hash(req.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`));
}
