import Link from "next/link";
import type { Vehicle } from "@/lib/db/schema";
import { formatBRL, formatKm, formatYear, vehicleTitle } from "@/lib/format";
import { CarPlaceholder } from "./icons";
import { StatusBadge } from "./StatusBadge";

export function VehicleCard({ v, interestHref }: { v: Vehicle; interestHref: string }) {
  const photo = v.photos[0];
  const href = `/estoque/${v.slug}`;
  const sold = v.status === "vendido";
  return (
    <article className={`group flex flex-col overflow-hidden bg-white ${sold ? "opacity-70" : ""}`}>
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-neutral-100">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.thumb}
            alt={vehicleTitle(v)}
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-black/20">
            <CarPlaceholder className="h-20 w-20" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {v.isExample && <span className="rounded-sm bg-yellow-300 px-2 py-1 text-[11px] font-bold uppercase text-black">Exemplo</span>}
          {v.status !== "disponivel" && <StatusBadge status={v.status} />}
        </div>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/45">{v.brand}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug">
          <Link href={href} className="hover:text-brand">
            {v.model} <span className="font-medium text-black/60">{v.version}</span>
          </Link>
        </h3>
        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-black/60">
          <li>{formatYear(v.yearManufacture, v.yearModel)}</li>
          <li aria-hidden>·</li>
          <li>{formatKm(v.km)}</li>
          <li aria-hidden>·</li>
          <li>{v.transmission}</li>
          <li aria-hidden>·</li>
          <li>{v.fuel}</li>
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-black/10 pt-4 mt-4">
          <p className="text-2xl font-bold tracking-tight text-brand">{formatBRL(v.price)}</p>
          {!sold && (
            <a href={interestHref} target="_blank" rel="noopener" className="text-sm font-semibold underline-offset-4 hover:underline">
              Tenho interesse
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
