import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getSettings } from "@/lib/settings";
import { contactLink, normalizeWhatsapp } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const href = contactLink(s, "Olá, CAR7! Vim pelo site e gostaria de atendimento.");
  const hasWa = !!normalizeWhatsapp(s.whatsapp);
  return (
    <>
      <Header contactHref={href} hasWhatsapp={hasWa} />
      <main className="pt-16">{children}</main>
      <Footer s={s} />
      <WhatsAppFloat href={href} hasWhatsapp={hasWa} />
    </>
  );
}
