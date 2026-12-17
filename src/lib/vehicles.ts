import "server-only";
import { cache } from "react";
import { desc, eq, ne } from "drizzle-orm";
import { getDb, schema } from "./db";
import type { Vehicle } from "./db/schema";
import { getSettings } from "./settings";

export type StockFilters = {
  q?: string;
  marca?: string;
  anoMin?: number;
  precoMin?: number;
  precoMax?: number;
  cambio?: string;
  combustivel?: string;
  ordem?: "menor-preco" | "maior-preco" | "menor-km" | "recentes";
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Veículos visíveis ao público, respeitando a opção da loja para carros vendidos. */
export async function publicVehicles(): Promise<Vehicle[]> {
  const { soldDisplay } = await getSettings();
  const q = getDb().select().from(schema.vehicles);
  const rows = await (soldDisplay === "show" ? q : q.where(ne(schema.vehicles.status, "vendido"))).orderBy(desc(schema.vehicles.createdAt));
  // vendidos sempre por último
  return rows.sort((a, b) => Number(a.status === "vendido") - Number(b.status === "vendido"));
}

export async function featuredVehicles(limit = 6) {
  return (await publicVehicles()).filter((v) => v.featured && v.status !== "vendido").slice(0, limit);
}

export function filterVehicles(list: Vehicle[], f: StockFilters) {
  let out = list.filter((v) => {
    if (f.marca && v.brand !== f.marca) return false;
    if (f.anoMin && v.yearModel < f.anoMin) return false;
    if (f.precoMin && v.price < f.precoMin) return false;
    if (f.precoMax && v.price > f.precoMax) return false;
    if (f.cambio && v.transmission !== f.cambio) return false;
    if (f.combustivel && v.fuel !== f.combustivel) return false;
    if (f.q) {
      const hay = norm(`${v.brand} ${v.model} ${v.version} ${v.color} ${v.yearModel}`);
      const compact = hay.replace(/[^a-z0-9]/g, "");
      const terms = norm(f.q).split(/\s+/).filter(Boolean);
      if (!terms.every((t) => hay.includes(t) || compact.includes(t.replace(/[^a-z0-9]/g, "")))) return false;
    }
    return true;
  });
  const sold = (v: Vehicle) => Number(v.status === "vendido");
  const sorters: Record<string, (a: Vehicle, b: Vehicle) => number> = {
    "menor-preco": (a, b) => a.price - b.price,
    "maior-preco": (a, b) => b.price - a.price,
    "menor-km": (a, b) => a.km - b.km,
  };
  if (f.ordem && sorters[f.ordem]) out = [...out].sort((a, b) => sold(a) - sold(b) || sorters[f.ordem!](a, b));
  return out;
}

export const getVehicleBySlug = cache(async (slug: string) => {
  const [v] = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.slug, slug)).limit(1);
  return v ?? null;
});

export async function similarVehicles(v: Vehicle, limit = 3) {
  return (await publicVehicles())
    .filter((o) => o.id !== v.id && o.status !== "vendido")
    .map((o) => ({ o, score: (o.brand === v.brand ? 2 : 0) + (Math.abs(o.price - v.price) < v.price * 0.25 ? 2 : 0) + (o.transmission === v.transmission ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.o);
}
