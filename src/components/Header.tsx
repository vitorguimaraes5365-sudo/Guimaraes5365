"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { WhatsappIcon } from "./icons";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/estoque", label: "Estoque" },
  { href: "/financiamento", label: "Financiamento" },
  { href: "/venda-seu-carro", label: "Venda seu carro" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function Header({ contactHref, hasWhatsapp }: { contactHref: string; hasWhatsapp: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between">
        <Link href="/" aria-label="CAR7 Veículos - início">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`text-sm font-medium transition-colors hover:text-ink ${isActive(n.href) ? "text-ink" : "text-black/55"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={contactHref} target={hasWhatsapp ? "_blank" : undefined} rel="noopener" className="hidden min-h-10 items-center gap-2 rounded-sm bg-ink px-4 text-sm font-semibold text-white hover:bg-black/80 sm:inline-flex">
            <WhatsappIcon className="h-4 w-4" /> {hasWhatsapp ? "WhatsApp" : "Ligar"}
          </a>
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3.5 w-6">
              <span className={`absolute left-0 h-0.5 w-6 bg-ink transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-6 bg-ink transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-0.5 w-6 bg-ink transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-black/5 bg-white lg:hidden" aria-label="Menu móvel">
          <ul className="container-x py-4">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={`flex min-h-14 items-center border-b border-black/5 text-xl font-semibold ${isActive(n.href) ? "text-brand" : ""}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-x pb-8">
            <a href={contactHref} className="btn-primary w-full">
              <WhatsappIcon /> {hasWhatsapp ? "Chamar no WhatsApp" : "Ligar para a loja"}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
