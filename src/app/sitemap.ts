import type { MetadataRoute } from "next";
import { publicVehicles } from "@/lib/vehicles";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = ["", "/estoque", "/financiamento", "/venda-seu-carro", "/sobre", "/contato"].map((p) => ({
    url: base + p,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const cars = (await publicVehicles())
    .filter((v) => v.status !== "vendido" && !v.isExample)
    .map((v) => ({ url: `${base}/estoque/${v.slug}`, lastModified: v.updatedAt, changeFrequency: "daily" as const, priority: 0.8 }));
  return [...pages, ...cars];
}
