import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { telLink } from "@/lib/whatsapp";
import { EvaluationForm } from "@/components/EvaluationForm";

export const metadata: Metadata = {
  title: "Venda seu carro ou use na troca",
  description: "Peça a avaliação do seu usado na CAR7 Veículos, em Sete Lagoas/MG. Ele pode entrar como parte do pagamento.",
  alternates: { canonical: "/venda-seu-carro" },
};

const renderedAt = () => Date.now();

export default async function VendaPage() {
  const s = await getSettings();
  return (
    <div className="container-x grid gap-14 py-14 sm:py-20 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="eyebrow">Avaliação do usado</p>
        <h1 className="h-display mt-3">Venda seu carro ou use na troca</h1>
        <p className="mt-5 text-lg text-black/60">
          Preencha os dados do seu veículo. A CAR7 avalia e pode usar o seu carro como parte do pagamento do próximo — ou comprar
          direto.
        </p>
        <ul className="mt-10 space-y-6">
          {[
            ["1", "Envie os dados", "O formulário monta uma mensagem pronta para o WhatsApp da loja."],
            ["2", "Avaliação", "A loja analisa as informações e combina a vistoria do carro."],
            ["3", "Proposta", "Você recebe a proposta de compra ou de troca, sem compromisso."],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-4">
              <span className="flex h-9 w-9 flex-none items-center justify-center bg-ink text-sm font-bold text-white">{n}</span>
              <div>
                <h2 className="font-bold">{t}</h2>
                <p className="mt-1 text-black/60">{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-black/50">O valor final depende da vistoria presencial do veículo.</p>
      </div>
      <div className="relative">
        <EvaluationForm phoneHref={telLink(s.phone)} phone={s.phone} startedAt={renderedAt()} />
      </div>
    </div>
  );
}
