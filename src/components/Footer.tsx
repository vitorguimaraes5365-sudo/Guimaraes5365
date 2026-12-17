import Link from "next/link";
import { Logo } from "./Logo";
import type { StoreSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/whatsapp";

export function Footer({ s }: { s: StoreSettings }) {
  const wa = whatsappLink(s.whatsapp);
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Carros novos e seminovos em Sete Lagoas/MG. Compra, venda, troca e financiamento.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Navegação</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link href="/estoque" className="hover:text-white">Estoque</Link></li>
            <li><Link href="/financiamento" className="hover:text-white">Financiamento</Link></li>
            <li><Link href="/venda-seu-carro" className="hover:text-white">Venda seu carro</Link></li>
            <li><Link href="/sobre" className="hover:text-white">Sobre a CAR7</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Contato</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            {wa && <li><a href={wa} target="_blank" rel="noopener" className="hover:text-white">WhatsApp</a></li>}
            <li><a href={telLink(s.phone)} className="hover:text-white">{s.phone}</a></li>
            <li><a href={`mailto:${s.email}`} className="break-all hover:text-white">{s.email}</a></li>
            <li><a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener" className="hover:text-white">@{s.instagram}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Endereço</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80">{s.address}<br />{s.city}</p>
          {s.hours && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-white/60">{s.hours}</p>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/40 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} CAR7 Veículos. Sete Lagoas/MG.</p>
          <p>Preços e condições sujeitos a alteração sem aviso. Financiamento sujeito a aprovação de crédito.</p>
        </div>
      </div>
    </footer>
  );
}
