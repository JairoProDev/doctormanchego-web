import Image from "next/image";
import { publicPath } from "@/lib/paths";
import type { Publication } from "@/data/publications";

type Props = {
  publication: Publication;
  priority?: boolean;
  sizes?: string;
  className?: string;
  showSpine?: boolean;
};

export function PublicationCover({
  publication,
  priority = false,
  sizes = "(max-width: 640px) 70vw, 280px",
  className = "",
  showSpine = true,
}: Props) {
  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden rounded-[3px] bg-brand-navy shadow-[0_18px_40px_-18px_rgba(12,35,64,0.55)] ring-1 ring-brand-navy/15 ${className}`}
    >
      {publication.cover ? (
        <Image
          src={publicPath(publication.cover)}
          alt={`Portada de ${publication.titulo}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
      ) : (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-brand-navy via-brand-navy-soft to-brand-teal p-4 text-white">
          <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand-gold">
            {publication.venueShort}
          </span>
          <span className="font-serif text-base font-bold leading-snug">{publication.titulo}</span>
          <span className="text-xs text-brand-cream/70">{publication.year}</span>
        </div>
      )}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-white/10" aria-hidden />
      {showSpine ? (
        <span
          className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/35 via-black/10 to-transparent"
          aria-hidden
        />
      ) : null}
      <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" aria-hidden />
    </div>
  );
}
