"use client";
import { useRef, useState } from "react";
import type { Photo } from "@/lib/db/schema";

/** Reduz a foto no próprio celular antes de enviar (economiza dados e tempo). */
async function compress(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    // tenta tamanhos/qualidades menores até caber no limite de envio (4 MB)
    for (const [side, q] of [[2000, 0.86], [1800, 0.78], [1400, 0.7]] as const) {
      const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
      if (blob && blob.size < 3.8 * 1024 * 1024) {
        bmp.close();
        return blob;
      }
    }
    bmp.close();
    return file;
  } catch {
    return file; // o servidor valida e comprime de qualquer forma
  }
}

export function PhotoUploader({ name, initial, max = 30 }: { name: string; initial: Photo[]; max?: number }) {
  const [photos, setPhotos] = useState<Photo[]>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).slice(0, max - photos.length);
    if (files.length > list.length) setError(`Limite de ${max} foto(s).`);
    for (let k = 0; k < list.length; k++) {
      const f = list[k];
      if (!f.type.startsWith("image/")) {
        setError(`"${f.name}" não é uma imagem.`);
        continue;
      }
      setBusy(`Enviando ${k + 1} de ${list.length}...`);
      const fd = new FormData();
      fd.append("file", await compress(f), f.name.replace(/\.\w+$/, "") + ".jpg");
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Falha no envio.");
        setPhotos((p) => [...p, data as Photo]);
      } catch (e) {
        setError(`${f.name}: ${e instanceof Error ? e.message : "falha no envio"}`);
      }
    }
    setBusy(null);
    if (input.current) input.current.value = "";
  }

  const move = (i: number, d: number) =>
    setPhotos((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const c = [...p];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  return (
    <div>
      <input type="hidden" name={name} value={max === 1 ? photos[0]?.url ?? "" : JSON.stringify(photos)} />
      {photos.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.url} className="relative bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumb} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
              {i === 0 && max > 1 && <span className="absolute left-1 top-1 rounded-sm bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Capa</span>}
              <div className="flex text-sm">
                {max > 1 && (
                  <>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex-1 py-2 disabled:opacity-30" aria-label="Mover para a esquerda">←</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} className="flex-1 py-2 disabled:opacity-30" aria-label="Mover para a direita">→</button>
                  </>
                )}
                <button type="button" onClick={() => setPhotos((x) => x.filter((_, k) => k !== i))} className="flex-1 py-2 text-red-600" aria-label="Remover foto">Remover</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {photos.length < max && (
        <label className={`flex min-h-24 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-black/20 bg-white p-4 text-center text-sm hover:border-ink ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <span className="font-semibold">{busy ?? (max === 1 ? "Escolher foto" : "Adicionar fotos")}</span>
          <span className="mt-1 text-black/50">{max === 1 ? "JPG, PNG ou WEBP" : "Pode selecionar várias de uma vez. A primeira é a capa."}</span>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif" multiple={max > 1} className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={!!busy} />
        </label>
      )}
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      {photos.length > 0 && max > 1 && <p className="mt-2 text-xs text-black/50">As alterações nas fotos só valem depois de clicar em “Salvar”.</p>}
    </div>
  );
}
