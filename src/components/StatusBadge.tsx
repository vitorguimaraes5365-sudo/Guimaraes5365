import { STATUS_LABEL, type VehicleStatus } from "@/lib/constants";

export function StatusBadge({ status }: { status: VehicleStatus }) {
  const cls = {
    disponivel: "bg-emerald-600 text-white",
    reservado: "bg-amber-500 text-black",
    vendido: "bg-ink text-white",
  }[status];
  return <span className={`rounded-sm px-2 py-1 text-[11px] font-bold uppercase ${cls}`}>{STATUS_LABEL[status]}</span>;
}
