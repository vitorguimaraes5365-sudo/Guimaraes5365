"use client";
import { submitKeepingValues } from "@/components/useFormSubmit";
import { useActionState } from "react";
import Link from "next/link";
import type { Vehicle } from "@/lib/db/schema";
import { saveVehicle, type ActionState } from "@/app/actions/admin";
import { FUELS, TRANSMISSIONS } from "@/lib/constants";
import { PhotoUploader } from "./PhotoUploader";

const thisYear = new Date().getFullYear();
const fmt = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("pt-BR"));

export function VehicleForm({ v }: { v?: Vehicle }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveVehicle, {});
  const err = (k: string) => state.errors?.[k];
  const field = (k: string) => `input ${err(k) ? "border-red-500" : ""}`;
  const Err = (k: string) => (err(k) ? <p className="mt-1 text-sm text-red-600">{err(k)}</p> : null);

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-6" noValidate>
      {v && <input type="hidden" name="id" value={v.id} />}

      <section className="bg-white p-4 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Fotos</h2>
        <PhotoUploader name="photos" initial={v?.photos ?? []} />
        {Err("photos")}
      </section>

      <section className="grid gap-4 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-lg font-bold sm:col-span-2">Dados do veículo</h2>
        <div>
          <label className="label" htmlFor="brand">Marca *</label>
          <input id="brand" name="brand" defaultValue={v?.brand} placeholder="Ex.: Volkswagen" className={field("brand")} list="brands" required />
          <datalist id="brands">{["Chevrolet", "Fiat", "Ford", "Honda", "Hyundai", "Jeep", "Nissan", "Peugeot", "Renault", "Toyota", "Volkswagen", "BYD", "Citroën", "Mitsubishi", "Kia"].map((b) => <option key={b} value={b} />)}</datalist>
          {Err("brand")}
        </div>
        <div>
          <label className="label" htmlFor="model">Modelo *</label>
          <input id="model" name="model" defaultValue={v?.model} placeholder="Ex.: T-Cross" className={field("model")} required />
          {Err("model")}
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="version">Versão</label>
          <input id="version" name="version" defaultValue={v?.version} placeholder="Ex.: Highline 1.4 TSI" className={field("version")} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="yearManufacture">Ano fabricação *</label>
            <input id="yearManufacture" name="yearManufacture" inputMode="numeric" defaultValue={v?.yearManufacture ?? ""} placeholder={String(thisYear - 3)} className={field("yearManufacture")} />
            {Err("yearManufacture")}
          </div>
          <div>
            <label className="label" htmlFor="yearModel">Ano modelo *</label>
            <input id="yearModel" name="yearModel" inputMode="numeric" defaultValue={v?.yearModel ?? ""} placeholder={String(thisYear - 2)} className={field("yearModel")} />
            {Err("yearModel")}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="price">Preço (R$) *</label>
            <input id="price" name="price" inputMode="numeric" defaultValue={fmt(v?.price)} placeholder="89.900" className={field("price")} />
            {Err("price")}
          </div>
          <div>
            <label className="label" htmlFor="km">Km *</label>
            <input id="km" name="km" inputMode="numeric" defaultValue={fmt(v?.km)} placeholder="45.000" className={field("km")} />
            {Err("km")}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="transmission">Câmbio *</label>
          <select id="transmission" name="transmission" defaultValue={v?.transmission ?? ""} className={field("transmission")}>
            <option value="" disabled>Escolha</option>
            {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
          </select>
          {Err("transmission")}
        </div>
        <div>
          <label className="label" htmlFor="fuel">Combustível *</label>
          <select id="fuel" name="fuel" defaultValue={v?.fuel ?? ""} className={field("fuel")}>
            <option value="" disabled>Escolha</option>
            {FUELS.map((t) => <option key={t}>{t}</option>)}
          </select>
          {Err("fuel")}
        </div>
        <div>
          <label className="label" htmlFor="color">Cor</label>
          <input id="color" name="color" defaultValue={v?.color} placeholder="Ex.: Prata" className={field("color")} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="doors">Portas</label>
            <select id="doors" name="doors" defaultValue={v?.doors ?? ""} className={field("doors")}>
              <option value="">—</option>
              {[2, 3, 4, 5].map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="plateEnd">Final da placa</label>
            <input id="plateEnd" name="plateEnd" maxLength={1} inputMode="numeric" defaultValue={v?.plateEnd ?? ""} className={field("plateEnd")} />
            {Err("plateEnd")}
          </div>
        </div>
      </section>

      <section className="grid gap-4 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold">Opcionais e descrição</h2>
        <div>
          <label className="label" htmlFor="options">Opcionais (um por linha)</label>
          <textarea id="options" name="options" rows={6} defaultValue={v?.options.join("\n")} placeholder={"Ar-condicionado\nDireção elétrica\nCentral multimídia\nCâmera de ré"} className={`${field("options")} py-3`} />
        </div>
        <div>
          <label className="label" htmlFor="description">Descrição</label>
          <textarea id="description" name="description" rows={5} defaultValue={v?.description} placeholder="Estado de conservação, revisões, procedência..." className={`${field("description")} py-3`} />
        </div>
      </section>

      <section className="grid gap-4 bg-white p-4 sm:grid-cols-3 sm:p-6">
        <div className="sm:col-span-3">
          <h2 className="text-lg font-bold">Simulação no anúncio (opcional)</h2>
          <p className="text-sm text-black/55">Se preencher, aparece no anúncio como simulação. Deixe em branco para não mostrar.</p>
        </div>
        <div>
          <label className="label" htmlFor="downPayment">Entrada (R$)</label>
          <input id="downPayment" name="downPayment" inputMode="numeric" defaultValue={fmt(v?.downPayment)} className={field("downPayment")} />
        </div>
        <div>
          <label className="label" htmlFor="installmentCount">Nº de parcelas</label>
          <input id="installmentCount" name="installmentCount" inputMode="numeric" defaultValue={v?.installmentCount ?? ""} className={field("installmentCount")} />
          {Err("installmentCount")}
        </div>
        <div>
          <label className="label" htmlFor="installmentValue">Valor da parcela (R$)</label>
          <input id="installmentValue" name="installmentValue" inputMode="numeric" defaultValue={fmt(v?.installmentValue)} className={field("installmentValue")} />
        </div>
      </section>

      <section className="grid gap-4 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-lg font-bold sm:col-span-2">Publicação</h2>
        <div>
          <label className="label" htmlFor="status">Situação</label>
          <select id="status" name="status" defaultValue={v?.status ?? "disponivel"} className="input">
            <option value="disponivel">Disponível</option>
            <option value="reservado">Reservado</option>
            <option value="vendido">Vendido</option>
          </select>
        </div>
        <label className="flex min-h-12 items-center gap-3 self-end">
          <input type="checkbox" name="featured" defaultChecked={v?.featured} className="h-5 w-5 accent-[var(--color-brand)]" />
          <span className="font-medium">Mostrar em destaque na página inicial</span>
        </label>
      </section>

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-black/10 bg-white/95 p-4 backdrop-blur sm:mx-0">
        {state.error && <p className="self-center text-sm text-red-600" role="alert">{state.error}</p>}
        <Link href="/admin" className="btn-outline ml-auto">Cancelar</Link>
        <button className="btn-primary" disabled={pending}>{pending ? "Salvando..." : "Salvar"}</button>
      </div>
    </form>
  );
}
