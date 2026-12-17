import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export default async function HistoricoPage() {
  await requireAdmin();
  const list = await getDb().select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt), desc(schema.auditLog.id)).limit(300);
  return (
    <div>
      <h1 className="text-2xl font-bold">Histórico de alterações</h1>
      <p className="mt-1 text-sm text-black/55">Quem adicionou, editou ou retirou veículos, com data e hora (últimos 300 registros).</p>
      <ul className="mt-6 divide-y divide-black/5 bg-white">
        {list.length === 0 && <li className="p-6 text-center text-black/60">Nenhum registro ainda.</li>}
        {list.map((a) => (
          <li key={a.id} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="w-32 flex-none text-xs text-black/45">{formatDateTime(a.createdAt)}</span>
            <span className="text-sm"><strong>{a.userName}</strong> — {a.summary}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
