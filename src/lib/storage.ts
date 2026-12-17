import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp, { type Metadata as SharpMetadata } from "sharp";
import { put, del } from "@vercel/blob";
import type { Photo } from "./db/schema";

export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./data/uploads");
// a Vercel limita o corpo da requisição a 4,5 MB; o painel comprime a foto no celular antes de enviar
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "heif"]);

/** Na Vercel (ou com token configurado) as fotos vão para o Vercel Blob; sem isso, para o disco local (desenvolvimento). */
export const blobEnabled = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export class UploadError extends Error {}

/** URLs aceitas para fotos: Vercel Blob público ou /uploads local. */
export const PHOTO_URL_RE = /^(https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[\w\-/.]+\.(webp|jpg)|\/uploads\/[\w\-/]+\.(webp|jpg))$/;

async function store(key: string, data: Buffer, contentType: string): Promise<string> {
  if (blobEnabled()) {
    const blob = await put(key, data, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
    });
    return blob.url;
  }
  const full = path.join(UPLOAD_DIR, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
  return `/uploads/${key}`;
}

/**
 * Valida que o arquivo é realmente uma imagem (lendo o conteúdo, não só a extensão),
 * remove metadados (inclui GPS), corrige rotação e gera 3 versões comprimidas.
 */
export async function processAndStoreImage(input: Buffer): Promise<Photo> {
  if (input.length > MAX_UPLOAD_BYTES) throw new UploadError("Imagem acima de 4 MB.");
  let meta: SharpMetadata;
  try {
    meta = await sharp(input).metadata();
  } catch {
    throw new UploadError("Arquivo não é uma imagem válida.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) throw new UploadError("Formato de imagem não aceito.");
  if ((meta.width ?? 0) < 200 || (meta.height ?? 0) < 150) throw new UploadError("Imagem muito pequena.");

  const now = new Date();
  const sub = `fotos/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const id = randomUUID();
  const base = sharp(input, { limitInputPixels: 80_000_000 }).rotate();

  const [large, thumb, og] = await Promise.all([
    base.clone().resize({ width: 1600, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer(),
    base.clone().resize({ width: 640, height: 480, fit: "cover" }).webp({ quality: 70 }).toBuffer(),
    // JPEG 1200x630 para pré-visualização ao compartilhar no WhatsApp/redes
    base.clone().resize({ width: 1200, height: 630, fit: "cover" }).jpeg({ quality: 78, mozjpeg: true }).toBuffer(),
  ]);

  const [url, thumbUrl, ogUrl] = await Promise.all([
    store(`${sub}/${id}.webp`, large, "image/webp"),
    store(`${sub}/${id}-t.webp`, thumb, "image/webp"),
    store(`${sub}/${id}-og.jpg`, og, "image/jpeg"),
  ]);
  return { url, thumb: thumbUrl, og: ogUrl };
}

/** Caminho seguro dentro de UPLOAD_DIR (bloqueia ../). */
export function resolveUploadPath(rel: string): string | null {
  const full = path.resolve(UPLOAD_DIR, rel);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return null;
  return full;
}

export async function deletePhotoFiles(photos: Photo[]) {
  const urls = photos.flatMap((p) => [p.url, p.thumb, p.og]).filter(Boolean);
  const remote = urls.filter((u) => u.startsWith("https://"));
  if (remote.length && blobEnabled()) await del(remote).catch((e) => console.error("blob delete", e));
  for (const u of urls) {
    if (!u.startsWith("/uploads/")) continue;
    const full = resolveUploadPath(u.slice("/uploads/".length));
    if (full) await fs.rm(full, { force: true }).catch(() => {});
  }
}
