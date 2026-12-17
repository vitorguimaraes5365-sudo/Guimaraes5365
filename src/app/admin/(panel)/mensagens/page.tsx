import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { deleteLead, markLeadRead } from "@/app/actions/admin";
import { ConfirmButton, PendingButton } from "@/components/admin/ConfirmButton";

const LABELS: Record<string, string> = { marca: "Marca", modelo: "Modelo", ano: "Ano", km: "Km", cidade: "Cidade", observacoes: "Observações" };

export default async function MensagensPage() {
  await requireAdmin();
  const list = await getDb().select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(300);
  return (
    <div>
      <h1 className="text-2xl font-bold">Mensagens recebidas</h1>
      <p className="mt-1 text-sm text-black/55">Pedidos de avaliação enviados pelo site. Dados pessoais: visíveis só no painel. Exclua quando não precisar mais.</p>
      {list.length === 0 ? (
        <p className="mt-6 bg-white p-8 text-center text-black/60">Nenhuma mensagem ainda.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((l) => {
            const wa = whatsappLink(l.phone, `Olá, ${l.name.split(" ")[0]}! Aqui é da CAR7 Veículos, sobre a avaliação do seu ${l.data.marca ?? ""} ${l.data.modelo ?? ""}.`);
            return (
              <li key={l.id} className={`bg-white p-4 ${l.read ? "" : "border-l-4 border-brand"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold">{l.name} {!l.read && <span className="ml-1 text-xs font-semibold uppercase text-brand">Nova</span>}</p>
                  <p className="text-xs text-black/45">{formatDateTime(l.createdAt)} · Avaliação de usado</p>
                </div>
                <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                  {Object.entries(l.data).filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className={k === "observacoes" ? "sm:col-span-3" : ""}>
                      <dt className="inline text-black/50">{LABELS[k] ?? k}: </dt>
                      <dd className="inline whitespace-pre-line">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3 text-sm">
                  {wa && <a href={wa} target="_blank" rel="noopener" className="rounded-sm bg-[#25D366] px-3 py-2 font-semibold text-white">Responder no WhatsApp ({l.phone})</a>}
                  {!l.read && (
                    <form action={markLeadRead}>
                      <input type="hidden" name="id" value={l.id} />
                      <PendingButton className="rounded-sm border border-black/15 px-3 py-2">Marcar como lida</PendingButton>
                    </form>
                  )}
                  <form action={deleteLead} className="ml-auto">
                    <input type="hidden" name="id" value={l.id} />
                    <ConfirmButton message="Excluir esta mensagem?" className="rounded-sm px-3 py-2 text-red-600 hover:bg-red-50">Excluir</ConfirmButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
