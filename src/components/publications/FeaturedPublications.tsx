import Link from "next/link";
import { PublicationCover } from "./PublicationCover";
import {
  collectionLabels,
  publicationKindLabels,
  roleLabels,
  type Publication,
} from "@/data/publications";

type Props = { items: Publication[] };

export function FeaturedPublications({ items }: Props) {
  if (items.length === 0) return null;
  const [main, ...rest] = items;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <article className="group relative overflow-hidden rounded-3xl border border-brand-navy/8 bg-gradient-to-br from-white via-white to-brand-cream/70 p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-gold/10 blur-2xl" aria-hidden />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Link href={`/publicaciones/${main.slug}`} className="mx-auto w-[62%] shrink-0 sm:mx-0 sm:w-[42%]">
            <div className="transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[1deg]">
              <PublicationCover publication={main} priority sizes="(max-width: 640px) 60vw, 240px" />
            </div>
          </Link>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
              Destacado · {collectionLabels[main.collection]}
            </p>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-sage">
              {publicationKindLabels[main.kind]} · {main.venueShort} · {main.year}
            </p>
            <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-brand-navy sm:text-[1.7rem]">
              <Link href={`/publicaciones/${main.slug}`} className="hover:text-brand-teal">
                {main.titulo}
              </Link>
            </h3>
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-brand-navy/70">
              {main.resumen}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-brand-navy/55">
              <span>{main.autores.slice(0, 2).join(", ")}{main.autores.length > 2 ? " et al." : ""}</span>
              {main.rol ? (
                <>
                  <span className="h-1 w-1 rounded-full bg-brand-gold" aria-hidden />
                  <span>{roleLabels[main.rol] ?? main.rol}</span>
                </>
              ) : null}
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href={`/publicaciones/${main.slug}`}
                className="rounded-full bg-brand-navy px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-navy-soft"
              >
                Leer ficha completa
              </Link>
              {main.pdfUrl ? (
                <a
                  href={main.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-brand-navy/15 bg-white px-5 py-2.5 text-xs font-bold text-brand-navy transition hover:border-brand-teal/40"
                >
                  Abrir PDF
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </article>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        {rest.slice(0, 2).map((publication) => (
          <article
            key={publication.id}
            className="group flex items-center gap-4 rounded-3xl border border-brand-navy/8 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-teal/25 hover:shadow-lg"
          >
            <Link
              href={`/publicaciones/${publication.slug}`}
              className="w-[84px] shrink-0 transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[1deg] sm:w-[96px]"
            >
              <PublicationCover publication={publication} sizes="96px" />
            </Link>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                {collectionLabels[publication.collection]}
              </p>
              <h3 className="mt-1 font-serif text-[15px] font-bold leading-snug text-brand-navy">
                <Link href={`/publicaciones/${publication.slug}`} className="hover:text-brand-teal">
                  {publication.titulo}
                </Link>
              </h3>
              <p className="mt-1 text-[11px] font-medium text-brand-navy/55">
                {publication.venueShort} · {publication.year}
              </p>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-brand-navy/60">
                {publication.resumen}
              </p>
              <Link
                href={`/publicaciones/${publication.slug}`}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-teal transition group-hover:gap-2"
              >
                Ver ficha <span aria-hidden>→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
