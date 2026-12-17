import "server-only";
import { and, eq, gte, lt, count } from "drizzle-orm";
import { db, schema } from "./db";

export function countAttempts(kind: string, key: string, windowMs: number, onlyFailures = true) {
  const since = new Date(Date.now() - windowMs);
  const conds = [eq(schema.attempts.kind, kind), eq(schema.attempts.key, key), gte(schema.attempts.createdAt, since)];
  if (onlyFailures) conds.push(eq(schema.attempts.success, false));
  const [row] = db.select({ c: count() }).from(schema.attempts).where(and(...conds)).all();
  return row?.c ?? 0;
}

export function recordAttempt(kind: string, key: string, success: boolean) {
  db.insert(schema.attempts).values({ kind, key, success }).run();
  // limpeza de registros antigos (mais de 7 dias)
  if (Math.random() < 0.05) {
    db.delete(schema.attempts).where(lt(schema.attempts.createdAt, new Date(Date.now() - 7 * 864e5))).run();
  }
}
