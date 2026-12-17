import { adminOrNull } from "@/lib/auth";
import { processAndStoreImage, UploadError, MAX_UPLOAD_BYTES } from "@/lib/storage";

export async function POST(req: Request) {
  // permissão conferida no servidor em toda requisição
  const user = await adminOrNull();
  if (!user) return Response.json({ error: "Não autorizado." }, { status: 401 });

  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_UPLOAD_BYTES + 100_000) return Response.json({ error: "Arquivo muito grande." }, { status: 413 });

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return Response.json({ error: "Envio inválido." }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  if (!file.type.startsWith("image/")) return Response.json({ error: "Envie apenas imagens." }, { status: 415 });

  try {
    const photo = await processAndStoreImage(Buffer.from(await file.arrayBuffer()));
    return Response.json(photo);
  } catch (e) {
    const msg = e instanceof UploadError ? e.message : "Não foi possível processar a imagem.";
    if (!(e instanceof UploadError)) console.error("upload error", e);
    return Response.json({ error: msg }, { status: 400 });
  }
}
