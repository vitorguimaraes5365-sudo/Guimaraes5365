import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { featuredVehicles, publicVehicles } from "@/lib/vehicles";
import { contactLink, normalizeWhatsapp } from "@/lib/whatsapp";
import { QuickSearch } from "@/components/QuickSearch";
import { VehicleGrid } from "@/components/VehicleGrid";
import { EmptyStock } from "@/components/EmptyStock";
import { ArrowIcon, WhatsappIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { dealerJsonLd } from "@/lib/seo";

export default async function HomePage() {
  const s = await getSettings();
  const all = await publicVehicles();
  const featured = await featuredVehicles(6);
  const showcase = featured.length ? featured : all.filter((v) => v.status !== "vendido").slice(0, 6);
  const brands = [...new Set(all.map((v) => v.brand))].sort();
  const hasWa = !!normalizeWhatsapp(s.whatsapp);
  const wa = contactLink(s, "Olá, CAR7! Vim pelo site e gostaria de atendimento.");
  const heroImg = s.heroImage || showcase[0]?.photos[0]?.url || "";

  return (
    <>
      <JsonLd data={dealerJsonLd(s)} />

      {/* ABERTURA */}
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-ink text-white">
        {heroImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImg} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_30%,#2a2a2a_0%,#0e0e0e_60%)]">
            <div className="absolute -right-40 top-1/4 h-[60vh] w-[90vw] rounded-[100%] border border-white/[0.06]" />
            <div className="absolute -right-20 top-1/3 h-[50vh] w-[70vw] rounded-[100%] border border-brand/20" />
          </div>
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
        <div className="container-x pb-10 pt-24 sm:pb-16">
          <p className="eyebrow">Sete Lagoas · MG</p>
          <h1 className="h-display mt-4 max-w-3xl">Seu próximo carro está na CAR7</h1>
          <p className="mt-5 max-w-xl text-lg text-white/75">
            Carros novos e seminovos em Sete Lagoas, com financiamento e avaliação do seu usado na troca.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/estoque" className="btn-primary">Ver estoque <ArrowIcon /></Link>
            <a href={wa} target={hasWa ? "_blank" : undefined} rel="noopener" className="btn-ghost-light">
              <WhatsappIcon /> {hasWa ? "Chamar no WhatsApp" : "Ligar para a loja"}
            </a>
          </div>
          <div className="mt-10 max-w-4xl sm:mt-14">
            <QuickSearch brands={brands} />
          </div>
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="container-x py-20 sm:py-28">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Destaques</p>
            <h2 className="h-section mt-3">Carros em destaque</h2>
          </div>
          <Link href="/estoque" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-brand">
            Ver estoque completo <ArrowIcon />
          </Link>
        </div>
        {showcase.length ? (
          <VehicleGrid list={showcase} s={s} />
        ) : (
          <EmptyStock href={wa} title="Estoque sendo atualizado" text="Estamos cadastrando nossos veículos no site. Fale com a gente para saber o que temos disponível agora." />
        )}
      </section>

      {/* SERVIÇOS */}
      <section className="bg-neutral-100">
        <div className="container-x grid gap-px py-20 sm:py-28 lg:grid-cols-3">
          {[
            { t: "Financiamento", d: "Simule a parcela e envie para a loja. Ajudamos você com a proposta junto às financeiras.", href: "/financiamento", cta: "Simular agora" },
            { t: "Seu usado na troca", d: "Avaliamos o seu carro e ele pode entrar como parte do pagamento do próximo.", href: "/venda-seu-carro", cta: "Pedir avaliação" },
            { t: "Compra e venda", d: "Compramos, vendemos e trocamos veículos novos e seminovos, com atendimento direto.", href: "/sobre", cta: "Conheça a CAR7" },
          ].map((c) => (
            <div key={c.t} className="flex flex-col bg-white p-8 sm:p-10">
              <h3 className="text-2xl font-bold tracking-tight">{c.t}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-black/60">{c.d}</p>
              <Link href={c.href} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-dark">
                {c.cta} <ArrowIcon />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CHAMADA FINAL */}
      <section className="bg-ink text-white">
        <div className="container-x flex flex-col items-start justify-between gap-8 py-20 sm:py-24 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow">Mais de 10 anos no mercado</p>
            <h2 className="h-section mt-3 max-w-2xl">Venha conhecer a loja: {s.address}</h2>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/contato" className="btn-ghost-light">Como chegar</Link>
            <a href={wa} target={hasWa ? "_blank" : undefined} rel="noopener" className="btn-primary"><WhatsappIcon /> Falar agora</a>
          </div>
        </div>
      </section>
    </>
  );
}
