/**
 * Cria outro administrador (ex.: um vendedor). Uso:
 *   npm run admin:create -- "Nome" email@loja.com
 * Uma senha provisória aleatória é exibida uma única vez; a troca é obrigatória no primeiro acesso.
 */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb, closeDb } from "../src/lib/db/client";
import { users } from "../src/lib/db/schema";
import { hashPassword } from "../src/lib/password";

async function main() {
  const [name, emailRaw] = process.argv.slice(2);
  const email = emailRaw?.trim().toLowerCase();
  if (!name || !email || !email.includes("@")) {
    console.error('Uso: npm run admin:create -- "Nome" email@loja.com');
    process.exit(1);
  }
  const db = getDb();
  if ((await db.select().from(users).where(eq(users.email, email)).limit(1)).length) {
    console.error("✖ Já existe um usuário com esse e-mail.");
    await closeDb();
    process.exit(1);
  }
  const temp = randomBytes(9).toString("base64url") + "7a";
  db.insert(users).values({ name, email, passwordHash: await hashPassword(temp), mustChangePassword: true });
  console.log(`✔ Administrador criado: ${email}\n  Senha provisória (mostrada só agora): ${temp}`);
  await closeDb();
}

main();
