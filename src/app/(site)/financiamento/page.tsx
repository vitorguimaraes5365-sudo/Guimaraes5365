import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { normalizeWhatsapp, telLink } from "@/lib/whatsapp";
import { DEFAULT_ILLUSTRATIVE_RATE } from "@/lib/constants";
import { FinanceSimulator } from "@/components/FinanceSimulator";

export const metadata: Metadata = {
  title: "Financiamento de veículos",
  description: "Simule o financiamento do seu carro na CAR7 Veículos em Sete Lagoas/MG. Use seu usado como entrada.",
  alternates: { canonical: "/financiamento" },
};

export default async function FinanciamentoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const s = await getSettings();
  const valor = Number(typeof sp.valor === "string" ? sp.valor.replace(/\D/g, "") : 0) || undefined;
  const veiculo = typeof sp.veiculo === "string" ? sp.veiculo.slice(0, 120) : undefined;
  const officialRate = Number(s.financeRate.replace(",", "."));
  const rateIsOfficial = officialRate > 0;

  return (
    <div className="container-x py-14 sm:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Financiamento</p>
        <h1 className="h-display mt-3">Financie seu próximo carro</h1>
        <p className="mt-5 text-lg text-black/60">
          A CAR7 encaminha sua proposta para as financeiras parceiras e acompanha o processo com você.
        </p>
      </div>

      <ol className="mt-14 grid gap-px bg-black/10 sm:grid-cols-3">
        {[
          ["Escolha o carro", "Veja o estoque e defina o veículo que você quer."],
          ["Simule e envie", "Faça a simulação abaixo e mande para a loja pelo WhatsApp."],
          ["Análise de crédito", "Enviamos a proposta para análise. Com a aprovação, você fecha o negócio."],
        ].map(([t, d], i) => (
          <li key={t} className="bg-white p-6 sm:p-8">
            <span className="text-sm font-bold text-brand">0{i + 1}</span>
            <h2 className="mt-2 text-xl font-bold">{t}</h2>
            <p className="mt-2 text-black/60">{d}</p>
          </li>
        ))}
      </ol>

      <section className="mt-16" aria-labelledby="simulador">
        <h2 id="simulador" className="h-section mb-8">Simulador</h2>
        <FinanceSimulator
          initialValue={valor}
          vehicle={veiculo}
          defaultRate={rateIsOfficial ? officialRate : DEFAULT_ILLUSTRATIVE_RATE}
          rateIsOfficial={rateIsOfficial}
          whatsappNumber={normalizeWhatsapp(s.whatsapp)}
          phoneHref={telLink(s.phone)}
        />
      </section>
    </div>
  );
}
