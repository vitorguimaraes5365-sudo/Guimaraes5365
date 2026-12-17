import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">Erro 404</p>
      <h1 className="mt-3 text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-3 text-black/60">O endereço pode ter mudado ou o veículo não está mais disponível.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/estoque" className="btn-primary">Ver estoque</Link>
        <Link href="/" className="btn-outline">Início</Link>
      </div>
    </div>
  );
}
