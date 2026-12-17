import "server-only";
import { and, eq, gte, lt, count } from "drizzle-orm";
import { getDb, schema } from "./db";

export async function countAttempts(kind: string, key: string, windowMs: number, onlyFailures = true) {
  const since = new Date(Date.now() - windowMs);
  const conds = [eq(schema.attempts.kind, kind), eq(schema.attempts.key, key), gte(schema.attempts.createdAt, since)];
  if (onlyFailures) conds.push(eq(schema.attempts.success, false));
  const [row] = await getDb().select({ c: count() }).from(schema.attempts).where(and(...conds));
  return row?.c ?? 0;
}

export async function recordAttempt(kind: string, key: string, success: boolean) {
  await getDb().insert(schema.attempts).values({ kind, key, success });
  // limpeza de registros antigos (mais de 7 dias)
  if (Math.random() < 0.05) {
    await getDb().delete(schema.attempts).where(lt(schema.attempts.createdAt, new Date(Date.now() - 7 * 864e5)));
  }
}
