import { WhatsappIcon, PhoneIcon } from "./icons";

export function WhatsAppFloat({ href, hasWhatsapp }: { href: string; hasWhatsapp: boolean }) {
  return (
    <a
      href={href}
      target={hasWhatsapp ? "_blank" : undefined}
      rel="noopener"
      aria-label={hasWhatsapp ? "Falar com a CAR7 no WhatsApp" : "Ligar para a CAR7"}
      className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105"
    >
      {hasWhatsapp ? <WhatsappIcon className="h-7 w-7" /> : <PhoneIcon className="h-6 w-6" />}
    </a>
  );
}
