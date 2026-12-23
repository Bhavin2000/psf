/**
 * Gets a database ready: creates or updates the tables, then adds the starter content if it is empty.
 * Safe to run again. On Fly it runs before every deploy (see fly.toml). It never adds demo data.
 */
import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getAnalyticsDb, getDb } from "../src/lib/db";
import { importStarterContent } from "../src/lib/db/starter";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing.");
  const folder = { migrationsFolder: path.join(process.cwd(), "drizzle") };
  const db = await getDb();
  await migrate(db, folder);
  console.log("Tables are up to date.");
  if (process.env.ANALYTICS_DATABASE_URL) { await migrate(await getAnalyticsDb(), folder); console.log("Analytics tables are up to date."); }
  console.log((await importStarterContent(db)) ? "Starter content added. Edit it in /admin." : "Content is already there, left as it is.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
