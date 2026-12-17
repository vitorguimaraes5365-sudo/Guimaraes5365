export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}
export function formatBRLCents(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
export function formatKm(km: number) {
  return `${km.toLocaleString("pt-BR")} km`;
}
export function formatYear(fab: number, mod: number) {
  return fab === mod ? String(mod) : `${fab}/${mod}`;
}
export function formatDateTime(d: Date) {
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
}
export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
export function vehicleTitle(v: { brand: string; model: string; version?: string | null }) {
  return [v.brand, v.model, v.version].filter(Boolean).join(" ");
}
/** Parcela pela Tabela Price. rate em % ao mês. */
export function pricePmt(principal: number, ratePct: number, n: number) {
  if (principal <= 0 || n <= 0) return 0;
  const i = ratePct / 100;
  if (i === 0) return principal / n;
  return (principal * i) / (1 - Math.pow(1 + i, -n));
}
