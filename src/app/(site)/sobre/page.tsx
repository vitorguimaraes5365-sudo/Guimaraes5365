import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { contactLink, normalizeWhatsapp } from "@/lib/whatsapp";
import { WhatsappIcon, InstagramIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Sobre a CAR7",
  description: "Há mais de 10 anos a CAR7 Veículos compra, vende e troca carros novos e seminovos em Sete Lagoas/MG.",
  alternates: { canonical: "/sobre" },
};

export default async function SobrePage() {
  const s = await getSettings();
  const hasWa = !!normalizeWhatsapp(s.whatsapp);
  const wa = contactLink(s, "Olá, CAR7! Vim pelo site.");
  const items = [
    { t: "Financiamento", d: "Simulação e encaminhamento da proposta para análise de crédito.", href: "/financiamento" },
    { t: "Avaliação do usado", d: "Seu carro pode entrar como parte do pagamento.", href: "/venda-seu-carro" },
    { t: "Atendimento pelo WhatsApp", d: "Tire dúvidas, peça fotos e combine sua visita sem sair de casa.", href: wa, external: hasWa },
    { t: "Instagram", d: `Acompanhe as novidades em @${s.instagram}.`, href: `https://instagram.com/${s.instagram}`, external: true },
  ];
  return (
    <>
      <section className="bg-ink text-white">
        <div className="container-x py-20 sm:py-28">
          <p className="eyebrow">Sobre a CAR7</p>
          <h1 className="h-display mt-4 max-w-3xl">Mais de 10 anos comprando, vendendo e trocando carros em Sete Lagoas</h1>
        </div>
      </section>
      <section className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-2">
        <div className="space-y-5 text-lg leading-relaxed text-black/70">
          <p>
            A CAR7 Veículos é uma loja de carros novos e seminovos localizada no bairro Canaã, em Sete Lagoas/MG. Trabalhamos com
            compra, venda e troca de veículos, com atendimento próximo e direto.
          </p>
          <p>
            Você pode trazer o seu usado para avaliação e usá-lo como parte do pagamento, além de contar com a nossa ajuda para
            encaminhar o financiamento.
          </p>
          <div className="flex flex-col gap-3 pt-4 sm:flex-row">
            <Link href="/estoque" className="btn-dark">Ver estoque</Link>
            <a href={wa} target={hasWa ? "_blank" : undefined} rel="noopener" className="btn-outline"><WhatsappIcon /> Falar com a loja</a>
          </div>
        </div>
        <ul className="grid gap-px self-start bg-black/10 sm:grid-cols-2">
          {items.map((i) => (
            <li key={i.t} className="bg-white">
              <a href={i.href} target={i.external ? "_blank" : undefined} rel="noopener" className="block h-full p-6 hover:bg-neutral-50">
                <h2 className="flex items-center gap-2 font-bold">{i.t === "Instagram" && <InstagramIcon className="h-4 w-4" />}{i.t}</h2>
                <p className="mt-2 text-sm text-black/60">{i.d}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
