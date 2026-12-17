// Sem "server-only" aqui para que os scripts de linha de comando (setup, exemplos) possam reutilizar.
import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { attachDatabasePool } from "@vercel/functions";
import * as schema from "./schema";

type DB = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __car7db?: DB; __car7pool?: Pool };

export function connectionString() {
  // Neon (Vercel Marketplace) define DATABASE_URL (com pooler) e DATABASE_URL_UNPOOLED
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL não configurada. Conecte um banco Postgres (ex.: Neon) ao projeto.");
  return url;
}

/** Conexão criada só no primeiro uso (o build não quebra se a variável ainda não existir). */
export function getDb(): DB {
  if (globalForDb.__car7db) return globalForDb.__car7db;
  const url = connectionString();
  // SSL vem do próprio endereço (sslmode=require)
  const pool = new Pool({ connectionString: url, max: 5 });
  attachDatabasePool(pool); // fecha conexões ociosas antes da instância suspender (Vercel)
  globalForDb.__car7pool = pool;
  globalForDb.__car7db = drizzle(pool, { schema });
  return globalForDb.__car7db;
}

export async function closeDb() {
  await globalForDb.__car7pool?.end();
  globalForDb.__car7db = undefined;
  globalForDb.__car7pool = undefined;
}
