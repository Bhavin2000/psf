/**
 * Starts this computer's database fresh: starter content, no donations, no visits, one admin login.
 * The old data is moved to .data/old-…, not deleted. Stop the site first.
 */
import { randomUUID } from "node:crypto";
import { existsSync, renameSync } from "node:fs";
import { hashPassword } from "better-auth/crypto";
import { getDb } from "../src/lib/db";
import { account, user } from "../src/lib/db/schema";

async function main() {
  if (process.env.DATABASE_URL) throw new Error("Refusing to touch a real database (DATABASE_URL is set).");
  const old = `.data/old-${new Date().toISOString().slice(0, 19).replace(/\D/g, "")}`;
  if (existsSync(".data/pg")) {
    try { renameSync(".data/pg", old); } catch { throw new Error("The database is in use. Stop `npm run dev` or `npm run preview` first, then run this again."); }
  }
  const db = await getDb();
  const id = randomUUID();
  await db.insert(user).values({ id, name: "Admin", email: "admin@example.com", role: "admin", emailVerified: true });
  await db.insert(account).values({ id: randomUUID(), userId: id, accountId: id, providerId: "credential", password: await hashPassword("demo-team-1") });
  console.log(`\nClean start ready: no demo drives, donations or visits.\n  Log in at /admin: admin@example.com / demo-team-1 (this computer only)${existsSync(old) ? `\n  Your old data is in ${old}. Delete it when you don't need it.` : ""}\n`);
  process.exit(0);
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
