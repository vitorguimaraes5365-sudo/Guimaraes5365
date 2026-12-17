import { requireAdmin } from "@/lib/auth";
import { VehicleForm } from "@/components/admin/VehicleForm";

export default async function NovoVeiculo() {
  await requireAdmin();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Adicionar veículo</h1>
      <VehicleForm />
    </div>
  );
}
