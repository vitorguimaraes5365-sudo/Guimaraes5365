"use client";
import { useMemo, useState } from "react";
import { formatBRL, formatBRLCents, pricePmt } from "@/lib/format";
import { WhatsappIcon } from "./icons";

const parseMoney = (s: string) => Number(s.replace(/\D/g, "")) || 0;
const maskMoney = (n: number) => (n ? n.toLocaleString("pt-BR") : "");

export function FinanceSimulator(props: {
  initialValue?: number;
  vehicle?: string;
  defaultRate: number;
  rateIsOfficial: boolean;
  whatsappNumber: string | null; // já normalizado
  phoneHref: string;
}) {
  const [valor, setValor] = useState(props.initialValue ?? 0);
  const [entrada, setEntrada] = useState(props.initialValue ? Math.round(props.initialValue * 0.3) : 0);
  const [parcelas, setParcelas] = useState(48);
  const [taxa, setTaxa] = useState(String(props.defaultRate).replace(".", ","));

  const rate = Number(taxa.replace(",", ".")) || 0;
  const financiado = Math.max(valor - entrada, 0);
  const pmt = useMemo(() => pricePmt(financiado, rate, parcelas), [financiado, rate, parcelas]);
  const entradaInvalida = entrada > valor && valor > 0;
  const ok = valor > 0 && financiado > 0 && !entradaInvalida && rate >= 0 && rate < 10;

  const msg = [
    "Olá, CAR7! Fiz uma simulação de financiamento no site:",
    props.vehicle ? `Veículo: ${props.vehicle}` : null,
    `Valor do carro: ${formatBRL(valor)}`,
    `Entrada: ${formatBRL(entrada)}`,
    `Parcelas: ${parcelas}x de aprox. ${formatBRLCents(pmt)} (taxa simulada ${taxa}% a.m.)`,
    "Gostaria de uma proposta.",
  ].filter(Boolean).join("\n");
  const href = props.whatsappNumber ? `https://wa.me/${props.whatsappNumber}?text=${encodeURIComponent(msg)}` : props.phoneHref;

  return (
    <div className="grid gap-8 border border-black/10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-14">
      <div className="space-y-5">
        {props.vehicle && <p className="text-sm text-black/60">Veículo: <strong className="text-ink">{props.vehicle}</strong></p>}
        <div>
          <label className="label" htmlFor="valor">Valor do carro (R$)</label>
          <input id="valor" inputMode="numeric" className="input" value={maskMoney(valor)} onChange={(e) => setValor(parseMoney(e.target.value))} placeholder="Ex.: 80.000" />
        </div>
        <div>
          <label className="label" htmlFor="entrada">Entrada (R$)</label>
          <input id="entrada" inputMode="numeric" className="input" value={maskMoney(entrada)} onChange={(e) => setEntrada(parseMoney(e.target.value))} placeholder="Ex.: 24.000" aria-invalid={entradaInvalida} />
          {entradaInvalida && <p className="mt-1 text-sm text-red-600">A entrada não pode ser maior que o valor do carro.</p>}
          <p className="mt-1 text-xs text-black/45">Seu usado pode entrar como parte da entrada, após avaliação.</p>
        </div>
        <div>
          <span className="label">Número de parcelas</span>
          <div className="grid grid-cols-5 gap-2">
            {[12, 24, 36, 48, 60].map((n) => (
              <button key={n} type="button" onClick={() => setParcelas(n)} aria-pressed={parcelas === n} className={`min-h-12 rounded-sm border text-sm font-semibold ${parcelas === n ? "border-ink bg-ink text-white" : "border-black/15 hover:border-ink"}`}>
                {n}x
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="taxa">Taxa de juros (% ao mês)</label>
          <input id="taxa" inputMode="decimal" className="input" value={taxa} onChange={(e) => setTaxa(e.target.value.replace(/[^\d,\.]/g, "").slice(0, 5))} />
          <p className="mt-1 text-xs text-black/45">
            {props.rateIsOfficial ? "Taxa de referência informada pela loja." : "Taxa ilustrativa apenas para simulação."} A taxa real depende do seu perfil de crédito.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between bg-ink p-6 text-white sm:p-8">
        <div>
          <p className="text-sm text-white/60">Parcela estimada</p>
          <p className="mt-2 text-5xl font-bold tracking-tight text-brand" aria-live="polite">{ok ? formatBRLCents(pmt) : "—"}</p>
          <p className="mt-1 text-white/70">{ok ? `em ${parcelas}x` : "Preencha valor e entrada"}</p>
          <dl className="mt-8 space-y-2 border-t border-white/15 pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-white/60">Valor financiado</dt><dd className="font-semibold">{formatBRL(financiado)}</dd></div>
            <div className="flex justify-between"><dt className="text-white/60">Total em parcelas</dt><dd className="font-semibold">{ok ? formatBRL(pmt * parcelas) : "—"}</dd></div>
          </dl>
        </div>
        <div className="mt-8">
          <a href={ok ? href : undefined} target={props.whatsappNumber ? "_blank" : undefined} rel="noopener" aria-disabled={!ok} className={`btn-primary w-full ${ok ? "" : "pointer-events-none opacity-50"}`}>
            <WhatsappIcon /> {props.whatsappNumber ? "Enviar simulação pelo WhatsApp" : "Ligar para a loja"}
          </a>
          <p className="mt-4 text-xs leading-relaxed text-white/50">
            Esta é apenas uma simulação. Não inclui IOF, tarifas e seguros e não é proposta de crédito. As condições finais
            (taxa, entrada e prazo) dependem da análise e aprovação da instituição financeira.
          </p>
        </div>
      </div>
    </div>
  );
}
