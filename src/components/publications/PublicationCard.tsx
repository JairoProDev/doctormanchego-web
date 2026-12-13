import Link from "next/link";
import { PublicationCover } from "./PublicationCover";
import {
  collectionLabels,
  publicationKindLabels,
  roleLabels,
  type Publication,
} from "@/data/publications";

type Props = {
  publication: Publication;
  priority?: boolean;
  compact?: boolean;
};

export function PublicationCard({ publication, priority, compact }: Props) {
  const href = `/publicaciones/${publication.slug}`;
  const role = publication.rol ? roleLabels[publication.rol] ?? publication.rol : null;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-brand-navy/8 bg-white p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-teal/25 hover:shadow-[0_24px_50px_-28px_rgba(12,35,64,0.55)]">
      <Link
        href={href}
        aria-label={`Ver ficha de ${publication.titulo}`}
        className="relative block overflow-hidden rounded-xl bg-gradient-to-br from-brand-cream-dark/70 via-brand-cream to-white p-5"
      >
        <span className="absolute left-3 top-3 z-10 rounded-full bg-brand-navy/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
          {collectionLabels[publication.collection]}
        </span>
        <div className="mx-auto w-[74%] transition duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[1.5deg] sm:w-[76%]">
          <PublicationCover publication={publication} priority={priority} sizes="(max-width: 640px) 55vw, 220px" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-1.5 pb-0.5 pt-4">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-sage">
          <span>{publication.venueShort}</span>
          <span className="h-1 w-1 rounded-full bg-brand-gold" aria-hidden />
          <span>{publication.year}</span>
          {publication.paginas ? (
            <>
              <span className="h-1 w-1 rounded-full bg-brand-gold" aria-hidden />
              <span>{publication.paginas} pp.</span>
            </>
          ) : null}
        </p>

        <h3 className="mt-2 font-serif text-[1.06rem] font-bold leading-snug text-brand-navy">
          <Link href={href} className="transition group-hover:text-brand-teal">
            {publication.titulo}
          </Link>
        </h3>

        {publication.subtitulo ? (
          <p className="mt-1 text-xs font-medium text-brand-teal/90">{publication.subtitulo}</p>
        ) : null}

        {!compact ? (
          <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-brand-navy/65">
            {publication.resumen}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[11px] font-medium text-brand-navy/55">
            {role ?? publicationKindLabels[publication.kind]}
          </span>
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal transition group-hover:gap-2.5"
          >
            Ver ficha
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
