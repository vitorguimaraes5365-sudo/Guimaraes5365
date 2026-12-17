import type { Metadata } from "next";
import { getSettings, fullAddress } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { dealerJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { WhatsappIcon, PhoneIcon, InstagramIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Contato e localização",
  description: "Endereço, telefone, e-mail e Instagram da CAR7 Veículos. Rua Rondônia, 91, Canaã, Sete Lagoas/MG.",
  alternates: { canonical: "/contato" },
};

export default async function ContatoPage() {
  const s = await getSettings();
  const wa = whatsappLink(s.whatsapp, "Olá, CAR7! Vim pelo site.");
  const addr = fullAddress(s);
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(addr)}&z=16&output=embed`;
  const routeHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr)}`;
  return (
    <div className="container-x py-14 sm:py-20">
      <JsonLd data={dealerJsonLd(s)} />
      <p className="eyebrow">Contato</p>
      <h1 className="h-display mt-3">Fale com a CAR7</h1>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-8">
          <div className="flex flex-col gap-3">
            {wa && <a href={wa} target="_blank" rel="noopener" className="btn-primary"><WhatsappIcon /> Chamar no WhatsApp</a>}
            <a href={telLink(s.phone)} className={wa ? "btn-outline" : "btn-primary"}><PhoneIcon /> Ligar {s.phone}</a>
          </div>
          <dl className="space-y-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-black/45">Endereço</dt>
              <dd className="mt-1 text-lg">{s.address}<br />{s.city}</dd>
              <a href={routeHref} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-brand hover:text-brand-dark">Traçar rota →</a>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-black/45">Telefone</dt>
              <dd className="mt-1 text-lg"><a href={telLink(s.phone)} className="hover:text-brand">{s.phone}</a></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-black/45">E-mail</dt>
              <dd className="mt-1 break-all text-lg"><a href={`mailto:${s.email}`} className="hover:text-brand">{s.email}</a></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-black/45">Instagram</dt>
              <dd className="mt-1 text-lg"><a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:text-brand"><InstagramIcon className="h-4 w-4" />@{s.instagram}</a></dd>
            </div>
            {s.hours && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-black/45">Horário de funcionamento</dt>
                <dd className="mt-1 whitespace-pre-line text-lg">{s.hours}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 lg:aspect-auto lg:min-h-[480px]">
          <iframe title={`Mapa: ${addr}`} src={mapSrc} className="h-full min-h-[320px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </div>
      </div>
    </div>
  );
}
