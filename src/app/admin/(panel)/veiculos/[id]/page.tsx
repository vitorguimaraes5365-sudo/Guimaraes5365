import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { VehicleForm } from "@/components/admin/VehicleForm";

export default async function EditarVeiculo({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const v = Number.isInteger(id) ? (await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.id, id)).limit(1))[0] : undefined;
  if (!v) notFound();
  return (
    <div>
      <h1 className="text-2xl font-bold">Editar: {v.brand} {v.model}</h1>
      <p className="mb-6 mt-1 text-sm text-black/50">
        Cadastrado {formatDateTime(v.createdAt)}{v.createdBy ? ` por ${v.createdBy}` : ""} · Última alteração {formatDateTime(v.updatedAt)}{v.updatedBy ? ` por ${v.updatedBy}` : ""}
        {v.isExample && <span className="ml-2 rounded-sm bg-yellow-300 px-1.5 py-0.5 text-[11px] font-bold uppercase text-black">Exemplo</span>}
      </p>
      <VehicleForm v={v} />
    </div>
  );
}
