import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp, { type Metadata as SharpMetadata } from "sharp";
import type { Photo } from "./db/schema";

export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./data/uploads");
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "heif"]);

export class UploadError extends Error {}

/**
 * Valida que o arquivo é realmente uma imagem (lendo o conteúdo, não só a extensão),
 * remove metadados (inclui GPS), corrige rotação e gera 3 versões comprimidas.
 */
export async function processAndStoreImage(input: Buffer): Promise<Photo> {
  if (input.length > MAX_UPLOAD_BYTES) throw new UploadError("Imagem acima de 15 MB.");
  let meta: SharpMetadata;
  try {
    meta = await sharp(input).metadata();
  } catch {
    throw new UploadError("Arquivo não é uma imagem válida.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) throw new UploadError("Formato de imagem não aceito.");
  if ((meta.width ?? 0) < 200 || (meta.height ?? 0) < 150) throw new UploadError("Imagem muito pequena.");

  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(UPLOAD_DIR, sub);
  await fs.mkdir(dir, { recursive: true });
  const id = randomUUID();
  const base = sharp(input, { limitInputPixels: 80_000_000 }).rotate();

  await Promise.all([
    base.clone().resize({ width: 1600, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(dir, `${id}.webp`)),
    base.clone().resize({ width: 640, height: 480, fit: "cover" }).webp({ quality: 70 }).toFile(path.join(dir, `${id}-t.webp`)),
    // JPEG 1200x630 para pré-visualização ao compartilhar no WhatsApp/redes
    base.clone().resize({ width: 1200, height: 630, fit: "cover" }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, `${id}-og.jpg`)),
  ]);

  return {
    url: `/uploads/${sub}/${id}.webp`,
    thumb: `/uploads/${sub}/${id}-t.webp`,
    og: `/uploads/${sub}/${id}-og.jpg`,
  };
}

/** Caminho seguro dentro de UPLOAD_DIR (bloqueia ../). */
export function resolveUploadPath(rel: string): string | null {
  const full = path.resolve(UPLOAD_DIR, rel);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return null;
  return full;
}

export async function deletePhotoFiles(photos: Photo[]) {
  for (const p of photos) {
    for (const u of [p.url, p.thumb, p.og]) {
      if (!u?.startsWith("/uploads/")) continue;
      const full = resolveUploadPath(u.slice("/uploads/".length));
      if (full) await fs.rm(full, { force: true }).catch(() => {});
    }
  }
}
