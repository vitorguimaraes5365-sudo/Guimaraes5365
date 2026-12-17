/** Logo provisório em texto. Substitua por <img src="/logo.svg"> quando a loja enviar o logo em boa qualidade. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <span className="text-2xl leading-none">
        CAR<span className="text-brand">7</span>
      </span>
      <span className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${light ? "text-white/60" : "text-black/50"}`}>
        Veículos
      </span>
    </span>
  );
}
