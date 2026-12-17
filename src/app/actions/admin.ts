"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import type { Photo, Vehicle } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { slugify, vehicleTitle } from "@/lib/format";
import { saveSettings } from "@/lib/settings";
import { deletePhotoFiles, PHOTO_URL_RE } from "@/lib/storage";
import { FUELS, STATUS_LABEL, TRANSMISSIONS } from "@/lib/constants";
import { normalizeWhatsapp } from "@/lib/whatsapp";

export type ActionState = { error?: string; errors?: Record<string, string>; ok?: string };

const money = z
  .string()
  .trim()
  .transform((v) => (v ? Number(v.replace(/\D/g, "")) : null))
  .refine((v) => v === null || (Number.isFinite(v) && v <= 50_000_000), "Valor inválido.");
const year = z.coerce.number({ message: "Ano inválido." }).int().min(1950, "Ano inválido.").max(new Date().getFullYear() + 2, "Ano inválido.");
const photoUrl = z.string().max(300).regex(PHOTO_URL_RE);

const VehicleSchema = z
  .object({
    brand: z.string().trim().min(2, "Informe a marca.").max(40),
    model: z.string().trim().min(1, "Informe o modelo.").max(60),
    version: z.string().trim().max(80).default(""),
    yearManufacture: year,
    yearModel: year,
    price: money.refine((v) => v !== null && v >= 1000, "Informe o preço."),
    km: money.refine((v) => v !== null, "Informe a km (0 para 0 km)."),
    transmission: z.enum(TRANSMISSIONS, { message: "Escolha o câmbio." }),
    fuel: z.enum(FUELS, { message: "Escolha o combustível." }),
    color: z.string().trim().max(30).default(""),
    doors: z.string().trim().transform((v) => (v ? Number(v) : null)).refine((v) => v === null || [2, 3, 4, 5].includes(v), "Portas inválido."),
    plateEnd: z.string().trim().max(1).regex(/^\d?$/, "Final da placa: apenas 1 número.").transform((v) => v || null),
    options: z.string().max(4000).default("").transform((v) => [...new Set(v.split(/\n|;/).map((o) => o.trim()).filter(Boolean))].slice(0, 80)),
    description: z.string().trim().max(5000).default(""),
    photos: z
      .string()
      .transform((v, ctx) => {
        try {
          return JSON.parse(v || "[]");
        } catch {
          ctx.addIssue({ code: "custom", message: "Fotos inválidas." });
          return z.NEVER;
        }
      })
      .pipe(z.array(z.object({ url: photoUrl, thumb: photoUrl, og: photoUrl })).max(30, "Máximo de 30 fotos.")),
    featured: z.string().optional().transform((v) => v === "on"),
    status: z.enum(["disponivel", "reservado", "vendido"]),
    downPayment: money,
    installmentValue: money,
    installmentCount: z.string().trim().transform((v) => (v ? Number(v) : null)).refine((v) => v === null || (Number.isInteger(v) && v > 0 && v <= 120), "Parcelas inválidas."),
  })
  .refine((d) => d.yearModel >= d.yearManufacture && d.yearModel - d.yearManufacture <= 1, { message: "Ano modelo deve ser igual ou 1 a mais que o de fabricação.", path: ["yearModel"] });

async function uniqueSlug(base: string, ignoreId?: number) {
  let slug = base || "veiculo";
  for (let i = 2; ; i++) {
    const [hit] = await getDb().select({ id: schema.vehicles.id }).from(schema.vehicles)
      .where(ignoreId ? and(eq(schema.vehicles.slug, slug), ne(schema.vehicles.id, ignoreId)) : eq(schema.vehicles.slug, slug)).limit(1);
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
}

function refreshPublic(v?: Pick<Vehicle, "slug">) {
  revalidatePath("/", "layout");
  if (v) revalidatePath(`/estoque/${v.slug}`);
}

export async function saveVehicle(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = Number(formData.get("id") ?? 0) || undefined;
  const parsed = VehicleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { error: "Confira os campos destacados.", errors };
  }
  const d = parsed.data;
  const values = { ...d, price: d.price!, km: d.km!, updatedAt: new Date(), updatedBy: user.name };
  const title = `${vehicleTitle(d)} ${d.yearModel}`;

  if (id) {
    const [existing] = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.id, id)).limit(1);
    if (!existing) return { error: "Veículo não encontrado." };
    const slug = await uniqueSlug(slugify(`${d.brand} ${d.model} ${d.version} ${d.yearModel}`), id);
    await getDb().update(schema.vehicles).set({ ...values, slug }).where(eq(schema.vehicles.id, id));
    const removed = existing.photos.filter((p) => !d.photos.some((n: Photo) => n.url === p.url));
    await deletePhotoFiles(removed);
    await audit(user, "editar", "veiculo", id, `Editou ${title}${existing.status !== d.status ? ` (status: ${STATUS_LABEL[d.status]})` : ""}`);
    refreshPublic(existing);
    refreshPublic({ slug });
  } else {
    const slug = await uniqueSlug(slugify(`${d.brand} ${d.model} ${d.version} ${d.yearModel}`));
    const [res] = await getDb().insert(schema.vehicles).values({ ...values, slug, createdBy: user.name }).returning({ id: schema.vehicles.id });
    await audit(user, "adicionar", "veiculo", res.id, `Adicionou ${title}`);
    refreshPublic();
  }
  redirect("/admin?salvo=1");
}

const idFrom = (fd: FormData) => z.coerce.number().int().positive().parse(fd.get("id"));

export async function setVehicleStatus(formData: FormData) {
  const user = await requireAdmin();
  const id = idFrom(formData);
  const status = z.enum(["disponivel", "reservado", "vendido"]).parse(formData.get("status"));
  const [v] = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.id, id)).limit(1);
  if (!v) return;
  await getDb().update(schema.vehicles).set({ status, updatedAt: new Date(), updatedBy: user.name }).where(eq(schema.vehicles.id, id));
  await audit(user, "status", "veiculo", id, `Marcou ${vehicleTitle(v)} ${v.yearModel} como ${STATUS_LABEL[status]}`);
  refreshPublic(v);
}

export async function toggleFeatured(formData: FormData) {
  const user = await requireAdmin();
  const id = idFrom(formData);
  const [v] = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.id, id)).limit(1);
  if (!v) return;
  await getDb().update(schema.vehicles).set({ featured: !v.featured, updatedAt: new Date(), updatedBy: user.name }).where(eq(schema.vehicles.id, id));
  await audit(user, "destaque", "veiculo", id, `${v.featured ? "Tirou dos destaques" : "Colocou em destaque"}: ${vehicleTitle(v)}`);
  refreshPublic(v);
}

export async function deleteVehicle(formData: FormData) {
  const user = await requireAdmin();
  const id = idFrom(formData);
  const [v] = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.id, id)).limit(1);
  if (!v) return;
  await getDb().delete(schema.vehicles).where(eq(schema.vehicles.id, id));
  await deletePhotoFiles(v.photos);
  await audit(user, "excluir", "veiculo", id, `Excluiu ${vehicleTitle(v)} ${v.yearModel}`);
  refreshPublic(v);
  redirect("/admin?excluido=1");
}

export async function deleteExamples() {
  const user = await requireAdmin();
  const list = await getDb().select().from(schema.vehicles).where(eq(schema.vehicles.isExample, true));
  if (!list.length) return;
  await getDb().delete(schema.vehicles).where(eq(schema.vehicles.isExample, true));
  for (const v of list) await deletePhotoFiles(v.photos);
  await audit(user, "excluir", "veiculo", null, `Apagou ${list.length} veículo(s) de exemplo`);
  refreshPublic();
}

const SettingsSchema = z.object({
  whatsapp: z.string().trim().max(30).refine((v) => !v || normalizeWhatsapp(v), "WhatsApp inválido. Use DDD + número, ex.: (31) 99999-9999."),
  phone: z.string().trim().min(8, "Informe o telefone.").max(30),
  email: z.string().trim().email("E-mail inválido.").max(120),
  address: z.string().trim().min(5, "Informe o endereço.").max(160),
  city: z.string().trim().min(3).max(60),
  instagram: z.string().trim().max(40).transform((v) => v.replace(/^@/, "").replace(/[^\w.]/g, "")),
  hours: z.string().trim().max(500),
  soldDisplay: z.enum(["hide", "show"]),
  financeRate: z.string().trim().max(6).refine((v) => !v || (Number(v.replace(",", ".")) > 0 && Number(v.replace(",", ".")) < 10), "Taxa inválida (ex.: 1,89)."),
  heroImage: z.union([z.literal(""), photoUrl]),
});

export async function saveSettingsAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const parsed = SettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { error: "Confira os campos destacados.", errors };
  }
  const d = parsed.data;
  await saveSettings({ ...d, whatsapp: d.whatsapp ? normalizeWhatsapp(d.whatsapp)! : "" });
  await audit(user, "configuracoes", "loja", null, "Atualizou os dados da loja");
  revalidatePath("/", "layout");
  return { ok: "Dados salvos." };
}

export async function markLeadRead(formData: FormData) {
  await requireAdmin();
  const id = idFrom(formData);
  await getDb().update(schema.leads).set({ read: true }).where(eq(schema.leads.id, id));
  revalidatePath("/admin/mensagens");
}

export async function deleteLead(formData: FormData) {
  const user = await requireAdmin();
  const id = idFrom(formData);
  await getDb().delete(schema.leads).where(eq(schema.leads.id, id));
  await audit(user, "excluir", "mensagem", id, "Excluiu uma mensagem recebida");
  revalidatePath("/admin/mensagens");
}
