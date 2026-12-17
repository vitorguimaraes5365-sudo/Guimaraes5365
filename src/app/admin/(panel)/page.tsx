import Link from "next/link";
import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { formatBRL, formatDateTime, formatKm, formatYear } from "@/lib/format";
import { STATUS_LABEL, type VehicleStatus } from "@/lib/constants";
import { deleteExamples, deleteVehicle, setVehicleStatus, toggleFeatured } from "@/app/actions/admin";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmButton, PendingButton } from "@/components/admin/ConfirmButton";
import { CarPlaceholder } from "@/components/icons";

const TABS: { v: string; l: string }[] = [
  { v: "", l: "Todos" },
  { v: "disponivel", l: "Disponíveis" },
  { v: "reservado", l: "Reservados" },
  { v: "vendido", l: "Vendidos" },
];

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const all = await getDb().select().from(schema.vehicles).orderBy(desc(schema.vehicles.updatedAt));
  const tab = TABS.some((t) => t.v === sp.status) ? sp.status ?? "" : "";
  const list = tab ? all.filter((v) => v.status === tab) : all;
  const examples = all.filter((v) => v.isExample).length;
  const counts = Object.fromEntries(TABS.map((t) => [t.v, t.v ? all.filter((v) => v.status === t.v).length : all.length]));

  return (
    <div>
      {sp.salvo && <p className="mb-4 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-800" role="status">Veículo salvo com sucesso.</p>}
      {sp.excluido && <p className="mb-4 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-800" role="status">Veículo excluído.</p>}
      {sp.senha && <p className="mb-4 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-800" role="status">Senha alterada.</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Veículos</h1>
        <Link href="/admin/veiculos/novo" className="btn-primary">+ Adicionar veículo</Link>
      </div>

      {examples > 0 && (
        <div className="mt-4 flex flex-col gap-3 rounded-sm border border-yellow-400 bg-yellow-50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>Há <strong>{examples}</strong> veículo(s) de <strong>exemplo</strong> no site. Apague antes de divulgar o site.</p>
          <form action={deleteExamples}>
            <ConfirmButton message="Apagar todos os veículos de exemplo?" className="btn-dark min-h-10 text-sm">Apagar exemplos</ConfirmButton>
          </form>
        </div>
      )}

      <nav className="mt-6 flex gap-1 overflow-x-auto" aria-label="Filtrar por status">
        {TABS.map((t) => (
          <Link key={t.v} href={t.v ? `/admin?status=${t.v}` : "/admin"} className={`whitespace-nowrap rounded-sm px-3 py-2 text-sm font-medium ${tab === t.v ? "bg-ink text-white" : "bg-white text-black/70"}`}>
            {t.l} <span className="opacity-60">({counts[t.v]})</span>
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <div className="mt-6 bg-white p-10 text-center">
          <p className="font-semibold">Nenhum veículo {tab ? `com status “${STATUS_LABEL[tab as VehicleStatus]}”` : "cadastrado ainda"}.</p>
          {!tab && <Link href="/admin/veiculos/novo" className="btn-primary mt-5">Cadastrar o primeiro veículo</Link>}
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((v) => (
            <li key={v.id} className="bg-white p-3 sm:p-4">
              <div className="flex gap-3 sm:gap-4">
                <Link href={`/admin/veiculos/${v.id}`} className="h-20 w-24 flex-none overflow-hidden bg-neutral-100 sm:h-24 sm:w-32">
                  {v.photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.photos[0].thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-black/20"><CarPlaceholder className="h-10 w-10" /></div>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={v.status} />
                    {v.featured && <span className="rounded-sm bg-brand px-2 py-1 text-[11px] font-bold uppercase text-white">Destaque</span>}
                    {v.isExample && <span className="rounded-sm bg-yellow-300 px-2 py-1 text-[11px] font-bold uppercase">Exemplo</span>}
                    {v.photos.length === 0 && <span className="rounded-sm bg-red-100 px-2 py-1 text-[11px] font-bold uppercase text-red-700">Sem foto</span>}
                  </div>
                  <Link href={`/admin/veiculos/${v.id}`} className="mt-1 block truncate font-bold hover:text-brand">
                    {v.brand} {v.model} {v.version}
                  </Link>
                  <p className="text-sm text-black/60">{formatYear(v.yearManufacture, v.yearModel)} · {formatKm(v.km)} · <strong className="text-ink">{formatBRL(v.price)}</strong></p>
                  <p className="mt-0.5 text-xs text-black/40">Atualizado {formatDateTime(v.updatedAt)}{v.updatedBy ? ` por ${v.updatedBy}` : ""}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3 text-sm">
                <Link href={`/admin/veiculos/${v.id}`} className="rounded-sm bg-ink px-3 py-2 font-semibold text-white">Editar</Link>
                {(["disponivel", "reservado", "vendido"] as const).filter((s) => s !== v.status).map((s) => (
                  <form key={s} action={setVehicleStatus}>
                    <input type="hidden" name="id" value={v.id} />
                    <input type="hidden" name="status" value={s} />
                    <PendingButton className="rounded-sm border border-black/15 px-3 py-2 hover:border-ink">Marcar {STATUS_LABEL[s].toLowerCase()}</PendingButton>
                  </form>
                ))}
                <form action={toggleFeatured}>
                  <input type="hidden" name="id" value={v.id} />
                  <PendingButton className="rounded-sm border border-black/15 px-3 py-2 hover:border-ink">{v.featured ? "Tirar destaque" : "Destacar"}</PendingButton>
                </form>
                {v.status !== "vendido" && (
                  <Link href={`/estoque/${v.slug}`} target="_blank" className="rounded-sm px-3 py-2 text-black/60 hover:text-ink">Ver no site ↗</Link>
                )}
                <form action={deleteVehicle} className="ml-auto">
                  <input type="hidden" name="id" value={v.id} />
                  <ConfirmButton message={`Excluir de vez ${v.brand} ${v.model}? As fotos também serão apagadas. Para só tirar do site, use “Marcar vendido”.`} className="rounded-sm px-3 py-2 text-red-600 hover:bg-red-50">
                    Excluir
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
