import "server-only";
import { getDb, schema } from "./db";
import { cache } from "react";

export type StoreSettings = {
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  instagram: string;
  hours: string;
  soldDisplay: "hide" | "show";
  financeRate: string;
  heroImage: string;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  whatsapp: "",
  phone: "(31) 3151-6819",
  email: "car7veiculos@hotmail.com",
  address: "Rua Rondônia, 91, Canaã",
  city: "Sete Lagoas/MG",
  instagram: "car7veiculos_",
  hours: "",
  soldDisplay: "hide",
  financeRate: "",
  heroImage: "",
};

/** Lido uma vez por requisição. */
export const getSettings = cache(async (): Promise<StoreSettings> => {
  const rows = await getDb().select().from(schema.settings);
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in DEFAULT_SETTINGS) out[r.key] = r.value;
  return out as StoreSettings;
});

export async function saveSettings(values: Partial<StoreSettings>) {
  for (const [key, value] of Object.entries(values)) {
    if (!(key in DEFAULT_SETTINGS) || value === undefined) continue;
    await getDb().insert(schema.settings)
      .values({ key, value: String(value) })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value: String(value) } });
  }
}

export function fullAddress(s: StoreSettings) {
  return `${s.address}, ${s.city}`;
}
