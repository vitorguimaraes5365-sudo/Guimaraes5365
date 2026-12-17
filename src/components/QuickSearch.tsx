const PRICE_RANGES = [
  { v: "", l: "Qualquer preço" },
  { v: "50000", l: "Até R$ 50 mil" },
  { v: "80000", l: "Até R$ 80 mil" },
  { v: "120000", l: "Até R$ 120 mil" },
  { v: "200000", l: "Até R$ 200 mil" },
];

export function QuickSearch({ brands }: { brands: string[] }) {
  return (
    <form action="/estoque" method="get" className="grid gap-px overflow-hidden rounded-sm bg-black/10 shadow-2xl shadow-black/30 sm:grid-cols-[1fr_1.4fr_1fr_auto]" role="search" aria-label="Busca rápida de veículos">
      <label className="bg-white px-4 py-2.5">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-black/45">Marca</span>
        <select name="marca" className="w-full bg-transparent py-1 text-base font-medium text-ink focus:outline-none">
          <option value="">Todas</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      <label className="bg-white px-4 py-2.5">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-black/45">Modelo</span>
        <input name="q" placeholder="Ex.: Onix, HB20, Compass" className="w-full bg-transparent py-1 text-base font-medium text-ink placeholder:text-black/35 focus:outline-none" />
      </label>
      <label className="bg-white px-4 py-2.5">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-black/45">Preço</span>
        <select name="precoMax" className="w-full bg-transparent py-1 text-base font-medium text-ink focus:outline-none">
          {PRICE_RANGES.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
        </select>
      </label>
      <button type="submit" className="min-h-14 bg-brand px-8 text-[15px] font-semibold text-white hover:bg-brand-dark">Buscar</button>
    </form>
  );
}
