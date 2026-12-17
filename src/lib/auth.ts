import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { cache } from "react";
import { getDb, schema } from "./db";
import type { User } from "./db/schema";

const COOKIE = "car7_session";
const SESSION_HOURS = 8;

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600_000);
  await getDb().insert(schema.sessions).values({ id: hashToken(token), userId, expiresAt });
  await getDb().delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await getDb().delete(schema.sessions).where(eq(schema.sessions.id, hashToken(token)));
  jar.delete(COOKIE);
}

/** Usuário autenticado ou null. Validado no servidor a cada requisição. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await getDb()
    .select({ user: schema.users, expiresAt: schema.sessions.expiresAt })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(eq(schema.sessions.id, hashToken(token)))
    .limit(1);
  if (!row || row.expiresAt < new Date()) return null;
  return row.user;
});

/**
 * Exige administrador autenticado. Use em TODA página do painel e em TODA ação que altera dados.
 * Se a senha provisória ainda não foi trocada, manda para a tela de troca.
 */
export async function requireAdmin(opts: { allowMustChange?: boolean } = {}): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.mustChangePassword && !opts.allowMustChange) redirect("/admin/senha");
  return user;
}

/** Versão para Route Handlers: retorna null em vez de redirecionar. */
export async function adminOrNull(): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user || user.mustChangePassword) return null;
  return user;
}
