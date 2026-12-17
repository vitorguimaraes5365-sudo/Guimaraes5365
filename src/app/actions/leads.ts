"use server";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { clientKey } from "@/lib/request";
import { countAttempts, recordAttempt } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

const LeadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome.").max(80),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length >= 10 && v.length <= 13, "Informe um WhatsApp válido com DDD."),
  marca: z.string().trim().min(2, "Informe a marca.").max(40),
  modelo: z.string().trim().min(1, "Informe o modelo.").max(60),
  ano: z.coerce.number({ message: "Informe o ano." }).int().min(1950, "Ano inválido.").max(new Date().getFullYear() + 1, "Ano inválido."),
  km: z
    .string()
    .trim()
    .transform((v) => Number(v.replace(/\D/g, "")))
    .refine((v) => Number.isFinite(v) && v >= 0 && v <= 2_000_000, "Km inválida."),
  cidade: z.string().trim().min(2, "Informe a cidade.").max(60),
  observacoes: z.string().trim().max(800).optional().default(""),
});

export type LeadState = { ok: boolean; errors?: Record<string, string>; message?: string; redirect?: string };

export async function submitEvaluation(_: LeadState, formData: FormData): Promise<LeadState> {
  // Anti-spam 1: campo invisível (robôs preenchem). Fingimos sucesso para não dar pista.
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Recebido." };
  // Anti-spam 2: formulário enviado rápido demais
  const startedAt = Number(formData.get("t") ?? 0);
  if (!startedAt || Date.now() - startedAt < 3000) return { ok: false, message: "Confira os dados e envie novamente." };
  // Anti-spam 3: limite por visitante
  const key = await clientKey();
  if ((await countAttempts("lead", key, 3600_000, false)) >= 5) return { ok: false, message: "Muitos envios em pouco tempo. Tente mais tarde ou ligue para a loja." };

  const parsed = LeadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, errors, message: "Confira os campos destacados." };
  }
  const d = parsed.data;
  await recordAttempt("lead", key, true);

  await getDb().insert(schema.leads)
    .values({
      type: "avaliacao",
      name: d.nome,
      phone: d.whatsapp,
      data: { marca: d.marca, modelo: d.modelo, ano: String(d.ano), km: String(d.km), cidade: d.cidade, observacoes: d.observacoes },
    });

  const s = await getSettings();
  const msg = [
    "Olá, CAR7! Quero uma avaliação do meu carro:",
    `Nome: ${d.nome}`,
    `WhatsApp: ${d.whatsapp}`,
    `Veículo: ${d.marca} ${d.modelo} ${d.ano}`,
    `Km: ${d.km.toLocaleString("pt-BR")}`,
    `Cidade: ${d.cidade}`,
    d.observacoes ? `Observações: ${d.observacoes}` : null,
  ].filter(Boolean).join("\n");
  const wa = whatsappLink(s.whatsapp, msg);
  return {
    ok: true,
    redirect: wa ?? undefined,
    message: wa
      ? "Dados recebidos! Abrindo o WhatsApp da loja com a mensagem pronta..."
      : `Dados recebidos! A loja vai entrar em contato. Se preferir, ligue: ${s.phone}`,
  };
}

