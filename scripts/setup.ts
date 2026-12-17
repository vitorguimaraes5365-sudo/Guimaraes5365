/**
 * Instalação: cria o banco, as tabelas e o primeiro administrador (se ainda não existir nenhum).
 * Uso: npm run setup   (lê ADMIN_NAME, ADMIN_EMAIL e ADMIN_INITIAL_PASSWORD do .env)
 */
import { count } from "drizzle-orm";
import { getDb } from "../src/lib/db/client";
import { users } from "../src/lib/db/schema";
import { hashPassword } from "../src/lib/password";

async function main() {
  const db = getDb();
  console.log("✔ Banco de dados pronto.");
  const [{ c }] = db.select({ c: count() }).from(users).all();
  if (c > 0) {
    console.log(`✔ Já existe(m) ${c} administrador(es). Nada a criar.`);
    return;
  }
  const name = process.env.ADMIN_NAME?.trim() || "Administrador";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const pw = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !pw) {
    console.error("✖ Defina ADMIN_EMAIL e ADMIN_INITIAL_PASSWORD no .env para criar o administrador.");
    process.exit(1);
  }
  if (pw.length < 10) {
    console.error("✖ ADMIN_INITIAL_PASSWORD precisa ter pelo menos 10 caracteres.");
    process.exit(1);
  }
  db.insert(users).values({ name, email, passwordHash: await hashPassword(pw), mustChangePassword: true }).run();
  console.log(`✔ Administrador criado: ${email}`);
  console.log("  A troca da senha provisória será exigida no primeiro acesso. Depois, apague ADMIN_INITIAL_PASSWORD do .env.");
}

main();
