"use server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { hashPassword, validateNewPassword, verifyPassword } from "@/lib/password";
import { clientKey } from "@/lib/request";
import { countAttempts, recordAttempt } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export type FormState = { error?: string; ok?: string };

const WINDOW = 15 * 60_000;

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const ip = await clientKey();

  // limite de tentativas: 5 falhas por IP ou 10 por conta a cada 15 minutos
  if ((await countAttempts("login", ip, WINDOW)) >= 5 || (await countAttempts("login", `u:${email}`, WINDOW)) >= 10) {
    return { error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." };
  }

  const [user] = email ? await getDb().select().from(schema.users).where(eq(schema.users.email, email)).limit(1) : [];
  // sempre calcula um hash para não revelar, pelo tempo de resposta, se o e-mail existe
  const valid = user
    ? await verifyPassword(password, user.passwordHash)
    : (await verifyPassword(password, "scrypt$32768$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAA"), false);

  await recordAttempt("login", ip, valid);
  await recordAttempt("login", `u:${email}`, valid);
  if (!user || !valid) return { error: "E-mail ou senha incorretos." };

  await createSession(user.id);
  await audit(user, "login", "sessao", null, "Entrou no painel");
  redirect(user.mustChangePassword ? "/admin/senha" : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireAdmin({ allowMustChange: true });
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!(await verifyPassword(current, user.passwordHash))) return { error: "Senha atual incorreta." };
  if (next !== confirm) return { error: "A confirmação não confere com a nova senha." };
  if (next === current) return { error: "A nova senha precisa ser diferente da atual." };
  const problem = validateNewPassword(next);
  if (problem) return { error: problem };

  await getDb().update(schema.users).set({ passwordHash: await hashPassword(next), mustChangePassword: false }).where(eq(schema.users.id, user.id));
  // encerra outras sessões e cria uma nova
  await getDb().delete(schema.sessions).where(eq(schema.sessions.userId, user.id));
  await createSession(user.id);
  await audit(user, "senha", "usuario", user.id, "Trocou a senha");
  redirect("/admin?senha=ok");
}
