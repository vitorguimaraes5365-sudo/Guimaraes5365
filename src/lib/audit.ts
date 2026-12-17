import "server-only";
import { db, schema } from "./db";
import type { User } from "./db/schema";

export function audit(user: Pick<User, "id" | "name">, action: string, entityType: string, entityId: string | number | null, summary: string) {
  db.insert(schema.auditLog)
    .values({ userId: user.id, userName: user.name, action, entityType, entityId: entityId == null ? null : String(entityId), summary })
    .run();
}
