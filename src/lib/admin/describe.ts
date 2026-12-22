import type { auditLog } from "../db/schema";

/** "asha@… · update event school-kit-drive" */
export const describe = (r: Pick<typeof auditLog.$inferSelect, "who" | "action" | "entity" | "entityId">) => `${r.who.split("@")[0]} · ${r.action} ${r.entity}${/^[0-9a-f-]{36}$/.test(r.entityId) || ["all", "site"].includes(r.entityId) ? "" : ` ${r.entityId}`}`;
