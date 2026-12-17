import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/admin/AuthForms";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="flex min-h-svh items-center justify-center px-5">
      <div className="w-full max-w-sm bg-white p-8 shadow-sm">
        <Link href="/"><Logo /></Link>
        <h1 className="mt-6 text-xl font-bold">Painel administrativo</h1>
        <p className="mt-1 text-sm text-black/55">Acesso restrito à equipe da loja.</p>
        <div className="mt-6"><LoginForm /></div>
      </div>
    </div>
  );
}
