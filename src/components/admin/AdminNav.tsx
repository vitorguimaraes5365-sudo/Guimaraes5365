"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/Logo";

const ITEMS = [
  { href: "/admin", label: "Veículos" },
  { href: "/admin/veiculos/novo", label: "+ Adicionar" },
  { href: "/admin/mensagens", label: "Mensagens" },
  { href: "/admin/configuracoes", label: "Dados da loja" },
  { href: "/admin/historico", label: "Histórico" },
];

export function AdminNav({ name, unread }: { name: string; unread: number }) {
  const path = usePathname();
  const active = (h: string) => (h === "/admin" ? path === "/admin" || /^\/admin\/veiculos\/\d+/.test(path) : path.startsWith(h));
  return (
    <header className="sticky top-0 z-30 bg-ink text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/admin" className="flex items-center gap-3"><Logo light /><span className="hidden text-xs text-white/50 sm:inline">Painel</span></Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-white/60 sm:inline">{name}</span>
          <Link href="/" target="_blank" className="text-white/70 hover:text-white">Ver site</Link>
          <form action={logout}><button className="rounded-sm border border-white/30 px-3 py-1.5 hover:bg-white hover:text-ink">Sair</button></form>
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2" aria-label="Painel">
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} className={`whitespace-nowrap rounded-sm px-3 py-2 text-sm font-medium ${active(i.href) ? "bg-white text-ink" : "text-white/75 hover:text-white"}`}>
            {i.label}
            {i.href === "/admin/mensagens" && unread > 0 && <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-[11px] text-white">{unread}</span>}
          </Link>
        ))}
      </nav>
    </header>
  );
}
