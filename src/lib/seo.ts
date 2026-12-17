import type { StoreSettings } from "./settings";
import { normalizeWhatsapp } from "./whatsapp";

export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
}

/** Converte "/uploads/..." em endereço completo; URLs do Blob já são completas. */
export function absoluteUrl(u: string) {
  return u.startsWith("http") ? u : siteUrl() + u;
}

export function dealerJsonLd(s: StoreSettings) {
  const wa = normalizeWhatsapp(s.whatsapp);
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "CAR7 Veículos",
    url: siteUrl(),
    telephone: "+55" + s.phone.replace(/\D/g, ""),
    email: s.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address,
      addressLocality: s.city.split("/")[0]?.trim(),
      addressRegion: s.city.split("/")[1]?.trim(),
      addressCountry: "BR",
    },
    sameAs: [`https://www.instagram.com/${s.instagram}`, ...(wa ? [`https://wa.me/${wa}`] : [])],
  };
}
