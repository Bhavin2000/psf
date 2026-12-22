import "server-only";
import type { SessionUser } from "./auth";
import { getDb, type Db } from "./db";
import { auditLog } from "./db/schema";

type Entry = { action: string; entity: string; id: string; before?: unknown; after?: unknown };

/** Pass the open transaction so that a change and its record are saved together or not at all. */
export async function audit(user: Pick<SessionUser, "id" | "email"> | null, e: Entry, db?: Pick<Db, "insert">) {
  await (db ?? (await getDb())).insert(auditLog).values({ userId: user?.id, who: user?.email ?? "Role API", action: e.action, entity: e.entity, entityId: e.id, before: e.before ?? null, after: e.after ?? null });
}
