import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/admin/AuthForms";

export default async function SenhaPage() {
  const user = await requireAdmin({ allowMustChange: true });
  return (
    <div className="flex min-h-svh items-center justify-center px-5">
      <div className="w-full max-w-sm bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold">Trocar senha</h1>
        {user.mustChangePassword ? (
          <p className="mt-2 rounded-sm bg-amber-50 p-3 text-sm text-amber-900">Primeiro acesso: defina uma senha pessoal para continuar. A senha provisória deixa de funcionar.</p>
        ) : (
          <Link href="/admin" className="mt-1 inline-block text-sm text-black/55 hover:text-ink">← Voltar ao painel</Link>
        )}
        <div className="mt-6"><ChangePasswordForm /></div>
      </div>
    </div>
  );
}
