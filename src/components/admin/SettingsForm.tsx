"use client";
import { submitKeepingValues } from "@/components/useFormSubmit";
import { useActionState } from "react";
import { saveSettingsAction, type ActionState } from "@/app/actions/admin";
import type { StoreSettings } from "@/lib/settings";
import { PhotoUploader } from "./PhotoUploader";

export function SettingsForm({ s }: { s: StoreSettings }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettingsAction, {});
  const err = (k: string) => state.errors?.[k];
  const F = ({ k, label, help, ...rest }: { k: keyof StoreSettings; label: string; help?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} name={k} defaultValue={s[k]} className={`input ${err(k) ? "border-red-500" : ""}`} {...rest} />
      {help && !err(k) && <p className="mt-1 text-xs text-black/50">{help}</p>}
      {err(k) && <p className="mt-1 text-sm text-red-600">{err(k)}</p>}
    </div>
  );
  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-6">
      <section className="grid gap-4 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-lg font-bold sm:col-span-2">Contato</h2>
        {F({ k: "whatsapp", label: "WhatsApp da loja", inputMode: "tel", placeholder: "(31) 9 0000-0000", help: "Todos os botões “WhatsApp” do site usam este número. Vazio = os botões ligam para o telefone." })}
        {F({ k: "phone", label: "Telefone", inputMode: "tel" })}
        {F({ k: "email", label: "E-mail", type: "email" })}
        {F({ k: "instagram", label: "Instagram (sem @)" })}
        {F({ k: "address", label: "Endereço" })}
        {F({ k: "city", label: "Cidade/UF" })}
        <div className="sm:col-span-2">
          <label className="label" htmlFor="hours">Horário de funcionamento</label>
          <textarea id="hours" name="hours" rows={3} defaultValue={s.hours} placeholder={"Segunda a sexta: 8h às 18h\nSábado: 8h às 12h"} className="input py-3" />
          <p className="mt-1 text-xs text-black/50">Se ficar vazio, o horário não aparece no site.</p>
        </div>
      </section>

      <section className="grid gap-4 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-lg font-bold sm:col-span-2">Estoque e financiamento</h2>
        <div>
          <label className="label" htmlFor="soldDisplay">Carros vendidos</label>
          <select id="soldDisplay" name="soldDisplay" defaultValue={s.soldDisplay} className="input">
            <option value="hide">Sair do estoque público</option>
            <option value="show">Aparecer como “Vendido”</option>
          </select>
        </div>
        {F({ k: "financeRate", label: "Taxa de referência do simulador (% ao mês)", inputMode: "decimal", placeholder: "Ex.: 1,89", help: "Se vazio, o simulador usa uma taxa ilustrativa e avisa o cliente." })}
      </section>

      <section className="bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold">Foto da abertura do site</h2>
        <p className="mb-4 text-sm text-black/55">Foto grande, de preferência horizontal. Se vazio, usa a foto do primeiro carro em destaque.</p>
        <PhotoUploader name="heroImage" max={1} initial={s.heroImage ? [{ url: s.heroImage, thumb: s.heroImage, og: s.heroImage }] : []} />
        {err("heroImage") && <p className="mt-1 text-sm text-red-600">{err("heroImage")}</p>}
      </section>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-black/10 bg-white/95 p-4 backdrop-blur sm:mx-0">
        {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
        {state.ok && <p className="text-sm text-emerald-700" role="status">{state.ok}</p>}
        <button className="btn-primary ml-auto" disabled={pending}>{pending ? "Salvando..." : "Salvar"}</button>
      </div>
    </form>
  );
}
