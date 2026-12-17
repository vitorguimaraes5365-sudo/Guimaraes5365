"use client";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/db/schema";
import { CarPlaceholder } from "./icons";

export function Gallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = photos.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  if (!n)
    return (
      <div className="flex aspect-[4/3] items-center justify-center bg-neutral-100 text-black/20">
        <CarPlaceholder className="h-28 w-28" />
      </div>
    );

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current == null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  const arrows = n > 1 && (
    <>
      <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl text-ink shadow">‹</button>
      <button type="button" onClick={() => go(1)} aria-label="Próxima foto" className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl text-ink shadow">›</button>
    </>
  );

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100" {...swipe}>
        <button type="button" className="block h-full w-full cursor-zoom-in" onClick={() => setFull(true)} aria-label="Ampliar foto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[i].url} alt={`${alt} - foto ${i + 1}`} className="h-full w-full object-cover" fetchPriority={i === 0 ? "high" : "auto"} />
        </button>
        {arrows}
        <span className="absolute bottom-3 right-3 rounded-sm bg-black/60 px-2 py-1 text-xs font-medium text-white">{i + 1} / {n}</span>
      </div>
      {n > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, k) => (
            <button key={p.url} type="button" onClick={() => setI(k)} aria-label={`Ver foto ${k + 1}`} className={`h-16 w-20 flex-none overflow-hidden border-2 sm:h-20 sm:w-28 ${k === i ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {full && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95" role="dialog" aria-modal="true" aria-label="Galeria ampliada" {...swipe}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[i].url} alt={`${alt} - foto ${i + 1}`} className="max-h-full max-w-full object-contain" />
          {arrows}
          <button type="button" onClick={() => setFull(false)} aria-label="Fechar" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-2xl text-ink">×</button>
        </div>
      )}
    </div>
  );
}
