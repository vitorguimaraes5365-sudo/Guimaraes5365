import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { filterVehicles, publicVehicles, type StockFilters } from "@/lib/vehicles";
import { contactLink } from "@/lib/whatsapp";
import { FUELS, TRANSMISSIONS } from "@/lib/constants";
import { VehicleGrid } from "@/components/VehicleGrid";
import { EmptyStock } from "@/components/EmptyStock";

export const metadata: Metadata = {
  title: "Estoque de carros novos e seminovos",
  description: "Veja o estoque completo da CAR7 Veículos em Sete Lagoas/MG. Filtre por marca, ano, preço, câmbio e combustível.",
  alternates: { canonical: "/estoque" },
};

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 80) : "");
const num = (v: string | string[] | undefined) => {
  const n = Number(str(v).replace(/\D/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export default async function EstoquePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const s = await getSettings();
  const all = await publicVehicles();
  const f: StockFilters = {
    q: str(sp.q) || undefined,
    marca: str(sp.marca) || undefined,
    anoMin: num(sp.anoMin),
    precoMin: num(sp.precoMin),
    precoMax: num(sp.precoMax),
    cambio: str(sp.cambio) || undefined,
    combustivel: str(sp.combustivel) || undefined,
    ordem: (["menor-preco", "maior-preco", "menor-km"].includes(str(sp.ordem)) ? str(sp.ordem) : undefined) as StockFilters["ordem"],
  };
  const list = filterVehicles(all, f);
  const brands = [...new Set(all.map((v) => v.brand))].sort();
  const years = [...new Set(all.map((v) => v.yearModel))].sort((a, b) => b - a);
  const hasFilter = Object.values(f).some(Boolean);
  const activeCount = [f.marca, f.anoMin, f.precoMin, f.precoMax, f.cambio, f.combustivel].filter(Boolean).length;
  const wa = contactLink(s, "Olá, CAR7! Procurei no site e não encontrei o carro que quero. Podem me ajudar?");

  const filters = (
    <>
      <div className="sm:col-span-2 lg:col-span-1">
        <label className="label" htmlFor="q">Buscar</label>
        <input id="q" name="q" defaultValue={f.q} placeholder="Modelo, versão, cor..." className="input" />
      </div>
      <div>
        <label className="label" htmlFor="marca">Marca</label>
        <select id="marca" name="marca" defaultValue={f.marca ?? ""} className="input">
          <option value="">Todas</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="anoMin">Ano a partir de</label>
        <select id="anoMin" name="anoMin" defaultValue={f.anoMin ?? ""} className="input">
          <option value="">Qualquer</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="precoMin">Preço mín.</label>
          <input id="precoMin" name="precoMin" inputMode="numeric" defaultValue={f.precoMin ?? ""} placeholder="R$" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="precoMax">Preço máx.</label>
          <input id="precoMax" name="precoMax" inputMode="numeric" defaultValue={f.precoMax ?? ""} placeholder="R$" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="cambio">Câmbio</label>
        <select id="cambio" name="cambio" defaultValue={f.cambio ?? ""} className="input">
          <option value="">Todos</option>
          {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="combustivel">Combustível</label>
        <select id="combustivel" name="combustivel" defaultValue={f.combustivel ?? ""} className="input">
          <option value="">Todos</option>
          {FUELS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="ordem">Ordenar por</label>
        <select id="ordem" name="ordem" defaultValue={f.ordem ?? ""} className="input">
          <option value="">Mais recentes</option>
          <option value="menor-preco">Menor preço</option>
          <option value="maior-preco">Maior preço</option>
          <option value="menor-km">Menor km</option>
        </select>
      </div>
      <div className="flex items-end gap-2">
        <button type="submit" className="btn-dark flex-1">Filtrar</button>
        {hasFilter && <Link href="/estoque" className="btn-outline">Limpar</Link>}
      </div>
    </>
  );

  return (
    <div className="container-x py-14 sm:py-20">
      <p className="eyebrow">Estoque</p>
      <h1 className="h-section mt-3">Estoque completo</h1>
      <p className="mt-3 text-black/60">
        {list.length} {list.length === 1 ? "veículo encontrado" : "veículos encontrados"}
      </p>

      <form method="get" action="/estoque" className="mt-8 border-y border-black/10 py-6">
        <input type="checkbox" id="toggle-filtros" className="peer sr-only" />
        <label htmlFor="toggle-filtros" className="flex min-h-12 cursor-pointer items-center justify-between font-semibold lg:hidden">
          <span>
            Filtros e ordenação{" "}
            {activeCount > 0 && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-xs text-white">{activeCount}</span>}
          </span>
          <span className="text-2xl leading-none" aria-hidden>+</span>
        </label>
        <div className="mt-4 hidden gap-4 peer-checked:grid sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-4">{filters}</div>
      </form>

      <div className="mt-12">
        {list.length ? (
          <VehicleGrid list={list} s={s} />
        ) : (
          <EmptyStock
            href={wa}
            title={all.length ? "Nenhum carro encontrado com esses filtros" : "Estoque sendo atualizado"}
            text={all.length ? "Tente ajustar a busca ou fale com a gente: podemos ajudar a encontrar o carro certo." : "Estamos cadastrando nossos veículos. Fale com a loja para saber o que está disponível."}
          />
        )}
      </div>
    </div>
  );
}
