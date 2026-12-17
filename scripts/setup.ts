/**
 * Instalação/atualização do banco: aplica as migrações e cria o primeiro administrador
 * (só se ainda não existir nenhum). Roda automaticamente no build da Vercel (npm run vercel-build)
 * e pode ser rodado à mão: npm run setup
 * Variáveis: DATABASE_URL (ou DATABASE_URL_UNPOOLED), ADMIN_NAME, ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD
 */
import path from "node:path";
import { Pool } from "pg";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { users } from "../src/lib/db/schema";
import { hashPassword } from "../src/lib/password";

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) {
    console.error("✖ DATABASE_URL não configurada. Na Vercel: Storage → conecte um banco Neon ao projeto.");
    process.exit(1);
  }
  const pool = new Pool({ connectionString: url, max: 1 });
  const db = drizzle(pool);
  try {
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
    console.log("✔ Banco de dados atualizado.");

    const [{ c }] = await db.select({ c: count() }).from(users);
    if (c > 0) {
      console.log(`✔ Já existe(m) ${c} administrador(es).`);
      return;
    }
    const name = process.env.ADMIN_NAME?.trim() || "Administrador";
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const pw = process.env.ADMIN_INITIAL_PASSWORD;
    if (!email || !pw || pw.length < 10) {
      console.warn("⚠ Nenhum administrador criado: defina ADMIN_EMAIL e ADMIN_INITIAL_PASSWORD (mín. 10 caracteres) e rode de novo / faça novo deploy.");
      return;
    }
    await db.insert(users).values({ name, email, passwordHash: await hashPassword(pw), mustChangePassword: true });
    console.log(`✔ Administrador criado: ${email}`);
    console.log("  A troca da senha provisória será exigida no primeiro acesso. Depois, apague ADMIN_INITIAL_PASSWORD.");
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error("✖ Falha na configuração do banco:", e instanceof Error ? e.message : e);
  process.exit(1);
});
