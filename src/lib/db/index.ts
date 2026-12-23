import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { importStarterContent } from "./starter";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

/** Analytics can sit in its own database so that it never fills or slows the one with donations. */
export async function getAnalyticsDb(): Promise<Db> {
  if (!process.env.ANALYTICS_DATABASE_URL) return getDb();
  return (g.__analytics ??= remote(process.env.ANALYTICS_DATABASE_URL));
}

async function remote(connectionString: string): Promise<Db> {
  const [{ drizzle }, { Pool }] = await Promise.all([import("drizzle-orm/node-postgres"), import("pg")]);
  const pool = new Pool({ connectionString, max: 5 });
  // Neon closes connections when it goes to sleep. Without this line that would stop the whole server.
  pool.on("error", (e) => console.warn("Database connection closed:", e.message));
  return drizzle(pool, { schema });
}

/**
 * DATABASE_URL set  → that Postgres (Neon in production).
 * DATABASE_URL empty → Postgres embedded in this process, stored in .data/pg.
 *                      Same SQL, no install, one process at a time. For local work only.
 */
async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) return remote(process.env.DATABASE_URL);
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_SERVICES !== "true") {
    throw new Error("DATABASE_URL is required in production.");
  }
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("drizzle-orm/pglite"),
    import("drizzle-orm/pglite/migrator"),
  ]);
  const dir = path.join(process.cwd(), ".data", "pg");
  mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  await importStarterContent(db as unknown as Db);
  return db as unknown as Db;
}

// Survives hot reloads: a second embedded instance on the same folder would corrupt it.
const g = globalThis as unknown as { __db?: Promise<Db>; __analytics?: Promise<Db> };
export const getDb = () =>
  (g.__db ??= connect().catch((e) => {
    g.__db = undefined;
    throw e;
  }));
