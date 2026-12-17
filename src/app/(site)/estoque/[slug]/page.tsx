import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { getVehicleBySlug, similarVehicles } from "@/lib/vehicles";
import { contactLink, normalizeWhatsapp } from "@/lib/whatsapp";
import { formatBRL, formatKm, formatYear, vehicleTitle } from "@/lib/format";
import { interestMessage } from "@/lib/messages";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import { Gallery } from "@/components/Gallery";
import { VehicleGrid } from "@/components/VehicleGrid";
import { StatusBadge } from "@/components/StatusBadge";
import { JsonLd } from "@/components/JsonLd";
import { WhatsappIcon } from "@/components/icons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVehicleBySlug((await params).slug);
  if (!v) return { title: "Veículo não encontrado" };
  const title = `${vehicleTitle(v)} ${formatYear(v.yearManufacture, v.yearModel)} - ${formatBRL(v.price)}`;
  const description = `${vehicleTitle(v)} ${v.yearModel}, ${formatKm(v.km)}, ${v.transmission}, ${v.fuel}. ${formatBRL(v.price)} na CAR7 Veículos, Sete Lagoas/MG.`;
  const img = v.photos[0]?.og;
  const hidden = v.status === "vendido" || v.isExample;
  return {
    title,
    description,
    alternates: { canonical: `/estoque/${v.slug}` },
    robots: hidden ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: `/estoque/${v.slug}`, images: img ? [{ url: img, width: 1200, height: 630, alt: vehicleTitle(v) }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: img ? [img] : undefined },
  };
}

export default async function VehiclePage({ params }: Props) {
  const v = await getVehicleBySlug((await params).slug);
  if (!v) notFound();
  const s = await getSettings();
  const title = vehicleTitle(v);
  const sold = v.status === "vendido";
  const hasWa = !!normalizeWhatsapp(s.whatsapp);
  const wa = contactLink(s, interestMessage(v, siteUrl()));
  const similar = await similarVehicles(v);

  const specs: [string, string | null][] = [
    ["Ano", formatYear(v.yearManufacture, v.yearModel)],
    ["Quilometragem", formatKm(v.km)],
    ["Câmbio", v.transmission],
    ["Combustível", v.fuel],
    ["Cor", v.color || null],
    ["Portas", v.doors ? String(v.doors) : null],
    ["Final da placa", v.plateEnd || null],
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Car",
          name: `${title} ${v.yearModel}`,
          brand: { "@type": "Brand", name: v.brand },
          model: v.model,
          vehicleModelDate: String(v.yearModel),
          productionDate: String(v.yearManufacture),
          mileageFromOdometer: { "@type": "QuantitativeValue", value: v.km, unitCode: "KMT" },
          vehicleTransmission: v.transmission,
          fuelType: v.fuel,
          color: v.color || undefined,
          numberOfDoors: v.doors || undefined,
          image: v.photos.map((p) => absoluteUrl(p.url)),
          offers: {
            "@type": "Offer",
            price: v.price,
            priceCurrency: "BRL",
            availability: sold ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
            seller: { "@type": "AutoDealer", name: "CAR7 Veículos" },
          },
        }}
      />
      <div className="container-x py-8 sm:py-12">
        <nav className="mb-6 text-sm text-black/50" aria-label="Trilha">
          <Link href="/estoque" className="hover:text-ink">Estoque</Link> <span aria-hidden>/</span> <span className="text-ink">{v.brand} {v.model}</span>
        </nav>

        {(v.isExample || v.status !== "disponivel") && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {v.isExample && <span className="rounded-sm bg-yellow-300 px-2 py-1 text-[11px] font-bold uppercase">Exemplo — anúncio fictício para teste</span>}
            {v.status !== "disponivel" && <StatusBadge status={v.status} />}
            {sold && <span className="text-sm text-black/60">Este veículo já foi vendido. Veja opções parecidas abaixo.</span>}
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <Gallery photos={v.photos} alt={title} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">{v.brand}</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {v.model} <span className="font-medium text-black/60">{v.version}</span>
            </h1>
            <p className="mt-2 text-black/60">{formatYear(v.yearManufacture, v.yearModel)} · {formatKm(v.km)} · {v.transmission}</p>

            <p className="mt-6 text-4xl font-bold tracking-tight text-brand">{formatBRL(v.price)}</p>

            {(v.downPayment || v.installmentValue) && (
              <div className="mt-4 border-l-2 border-brand bg-neutral-50 px-4 py-3 text-sm">
                <p className="font-semibold">Simulação de financiamento</p>
                <p className="mt-1 text-black/70">
                  {v.downPayment ? <>Entrada de {formatBRL(v.downPayment)}</> : null}
                  {v.downPayment && v.installmentValue ? " + " : null}
                  {v.installmentValue ? <>{v.installmentCount ? `${v.installmentCount}x de ` : "parcelas de "}{formatBRL(v.installmentValue)}</> : null}
                </p>
                <p className="mt-1 text-xs text-black/50">Valores ilustrativos. Condições finais dependem da aprovação de crédito.</p>
              </div>
            )}

            {!sold && (
              <div className="mt-6 grid gap-3">
                <a href={wa} target={hasWa ? "_blank" : undefined} rel="noopener" className="btn-primary">
                  <WhatsappIcon /> {hasWa ? "Chamar no WhatsApp" : "Ligar para a loja"}
                </a>
                <Link href={`/financiamento?valor=${v.price}&veiculo=${encodeURIComponent(`${title} ${v.yearModel}`)}`} className="btn-outline">
                  Simular financiamento
                </Link>
              </div>
            )}

            <dl className="mt-8 grid grid-cols-2 [&>div:last-child:nth-child(odd)]:col-span-2 gap-px overflow-hidden border border-black/10 bg-black/10">
              {specs.filter(([, val]) => val).map(([k, val]) => (
                <div key={k} className="bg-white px-4 py-3">
                  <dt className="text-xs uppercase tracking-wider text-black/45">{k}</dt>
                  <dd className="mt-0.5 font-semibold">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            {v.description && (
              <section>
                <h2 className="text-2xl font-bold tracking-tight">Descrição</h2>
                <p className="mt-4 whitespace-pre-line leading-relaxed text-black/70">{v.description}</p>
              </section>
            )}
            {v.options.length > 0 && (
              <section className={v.description ? "mt-12" : ""}>
                <h2 className="text-2xl font-bold tracking-tight">Opcionais</h2>
                <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {v.options.map((o) => (
                    <li key={o} className="flex items-start gap-2.5 text-black/75">
                      <span className="mt-2 h-1.5 w-1.5 flex-none bg-brand" aria-hidden /> {o}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="border-t border-black/10 bg-neutral-50">
          <div className="container-x py-16 sm:py-20">
            <h2 className="h-section mb-10">Carros parecidos</h2>
            <VehicleGrid list={similar} s={s} />
          </div>
        </section>
      )}
    </>
  );
}
