import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function ConfigPage() {
  await requireAdmin();
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dados da loja</h1>
        <Link href="/admin/senha" className="text-sm font-semibold underline-offset-4 hover:underline">Trocar minha senha</Link>
      </div>
      <SettingsForm s={await getSettings()} />
    </div>
  );
}
