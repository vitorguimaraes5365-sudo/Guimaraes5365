import type { Vehicle } from "./db/schema";
import { formatBRL, formatYear, vehicleTitle } from "./format";

export function interestMessage(v: Vehicle, siteUrl?: string) {
  const link = siteUrl ? `\n${siteUrl.replace(/\/$/, "")}/estoque/${v.slug}` : "";
  return `Olá, CAR7! Tenho interesse no ${vehicleTitle(v)} ${formatYear(v.yearManufacture, v.yearModel)}, anunciado por ${formatBRL(v.price)}. Ainda está disponível?${link}`;
}
