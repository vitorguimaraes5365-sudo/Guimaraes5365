"use client";
import { submitKeepingValues } from "@/components/useFormSubmit";
import { useActionState, useEffect, useState } from "react";
import { submitEvaluation, type LeadState } from "@/app/actions/leads";

const FIELDS = [
  { name: "nome", label: "Seu nome", autoComplete: "name", span: true },
  { name: "whatsapp", label: "Seu WhatsApp (com DDD)", autoComplete: "tel", inputMode: "tel" as const, placeholder: "(31) 9 0000-0000" },
  { name: "cidade", label: "Cidade", autoComplete: "address-level2", placeholder: "Sete Lagoas" },
  { name: "marca", label: "Marca", placeholder: "Ex.: Chevrolet" },
  { name: "modelo", label: "Modelo e versão", placeholder: "Ex.: Onix LT 1.0" },
  { name: "ano", label: "Ano", inputMode: "numeric" as const, placeholder: "Ex.: 2019" },
  { name: "km", label: "Quilometragem", inputMode: "numeric" as const, placeholder: "Ex.: 65.000" },
];

export function EvaluationForm({ phoneHref, phone, startedAt }: { phoneHref: string; phone: string; startedAt: number }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitEvaluation, { ok: false });
  const [t] = useState(startedAt);
  useEffect(() => {
    if (state.ok && state.redirect) window.location.href = state.redirect;
  }, [state]);

  if (state.ok)
    return (
      <div className="border border-emerald-600/30 bg-emerald-50 p-8" role="status">
        <h3 className="text-xl font-bold">Obrigado!</h3>
        <p className="mt-2 text-black/70">{state.message}</p>
        {state.redirect ? (
          <a href={state.redirect} className="btn-primary mt-6">Abrir WhatsApp</a>
        ) : (
          <a href={phoneHref} className="btn-primary mt-6">Ligar {phone}</a>
        )}
      </div>
    );

  return (
    <form onSubmit={submitKeepingValues(action)} className="grid gap-5 sm:grid-cols-2" noValidate>
      <input type="hidden" name="t" value={t} />
      {/* campo armadilha para robôs: invisível para pessoas */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Site <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {FIELDS.map((f) => (
        <div key={f.name} className={f.span ? "sm:col-span-2" : ""}>
          <label className="label" htmlFor={f.name}>{f.label}</label>
          <input id={f.name} name={f.name} className={`input ${state.errors?.[f.name] ? "border-red-500" : ""}`} autoComplete={f.autoComplete} inputMode={f.inputMode} placeholder={f.placeholder} aria-invalid={!!state.errors?.[f.name]} required />
          {state.errors?.[f.name] && <p className="mt-1 text-sm text-red-600">{state.errors[f.name]}</p>}
        </div>
      ))}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="observacoes">Observações (opcional)</label>
        <textarea id="observacoes" name="observacoes" rows={4} maxLength={800} className="input py-3" placeholder="Estado de conservação, revisões, detalhes, se quer trocar por outro carro..." />
      </div>
      {state.message && !state.ok && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={pending || !t}>
          {pending ? "Enviando..." : "Enviar para avaliação"}
        </button>
        <p className="mt-3 text-xs text-black/45">Seus dados são usados apenas para a loja retornar o contato sobre a avaliação.</p>
      </div>
    </form>
  );
}
