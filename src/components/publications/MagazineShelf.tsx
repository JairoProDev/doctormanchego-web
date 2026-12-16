import Link from "next/link";
import { PublicationCover } from "./PublicationCover";
import type { Publication } from "@/data/publications";

type Props = {
  items: Publication[];
};

export function MagazineShelf({ items }: Props) {
  return (
    <div className="relative">
      <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin] sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
        {items.map((publication) => (
          <Link
            key={publication.id}
            href={`/publicaciones/${publication.slug}`}
            className="group w-[70%] flex-none snap-start sm:w-auto"
          >
            <div className="relative overflow-hidden rounded-2xl border border-brand-navy/8 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-xl">
              <div className="relative mx-auto w-[72%]">
                <PublicationCover publication={publication} sizes="(max-width: 640px) 60vw, 200px" />
                <span className="absolute -right-2 -top-2 rounded-full bg-brand-gold px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-brand-navy shadow">
                  {publication.year}
                </span>
              </div>
              <div className="mt-4 border-t border-brand-navy/8 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-teal">
                  {publication.subtitulo}
                </p>
                <h3 className="mt-1 font-serif text-base font-bold leading-snug text-brand-navy group-hover:text-brand-teal">
                  {publication.titulo}
                </h3>
                <p className="mt-1 text-[11px] font-medium text-brand-navy/55">
                  {publication.rol === "director" ? "Dirección" : "Edición"} ·{" "}
                  {publication.paginas} pp. digitalizadas
                </p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-brand-navy/60">
                  {publication.resumen}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-teal transition group-hover:gap-2">
                  Abrir edición <span aria-hidden>→</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-2 h-px w-full bg-gradient-to-r from-transparent via-brand-gold/40 to-transparent" aria-hidden />
    </div>
  );
}
