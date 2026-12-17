import { WhatsappIcon } from "./icons";

export function EmptyStock({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <div className="mx-auto max-w-xl border border-black/10 px-6 py-14 text-center">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-3 text-black/60">{text}</p>
      <a href={href} target="_blank" rel="noopener" className="btn-primary mt-7">
        <WhatsappIcon /> Falar com a loja
      </a>
    </div>
  );
}
