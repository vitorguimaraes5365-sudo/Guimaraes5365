/** Normaliza um número brasileiro para o formato do wa.me (55 + DDD + número). */
export function normalizeWhatsapp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, "");
  if (!d) return null;
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (d.length < 12 || d.length > 13) return null;
  return d;
}

export function whatsappLink(number: string | null | undefined, message?: string) {
  const n = normalizeWhatsapp(number);
  if (!n) return null;
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function telLink(phone: string) {
  const d = phone.replace(/\D/g, "");
  return `tel:+55${d}`;
}

/** Link de contato principal: WhatsApp se cadastrado, senão telefone fixo da loja. */
export function contactLink(s: { whatsapp: string; phone: string }, message?: string) {
  return whatsappLink(s.whatsapp, message) ?? telLink(s.phone);
}
