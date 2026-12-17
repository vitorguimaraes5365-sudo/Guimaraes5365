import type { StoreSettings } from "./settings";
import { normalizeWhatsapp } from "./whatsapp";

export function siteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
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
