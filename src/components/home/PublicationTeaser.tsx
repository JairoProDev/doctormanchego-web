import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PublicationCard } from "@/components/publications/PublicationCard";
import { academicPublications, publicationStats } from "@/data/publications";

export function PublicationTeaser() {
  const picks = academicPublications().slice(0, 3);
  const stats = publicationStats();

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-3">
        {picks.map((p, i) => (
          <Reveal key={p.id} delayMs={i * 90}>
            <PublicationCard publication={p} />
          </Reveal>
        ))}
      </div>
      <Reveal delayMs={280}>
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand-gold/30 bg-gradient-to-r from-brand-navy to-brand-navy-soft px-6 py-5 text-white sm:flex-row">
          <div>
            <p className="font-serif text-lg font-bold">
              {stats.total} publicaciones · {stats.revistas} revistas dirigidas
            </p>
            <p className="mt-1 text-sm text-brand-cream/70">
              Artículos arbitrados, editoriales y el archivo completo de Acta Médica de Puno.
            </p>
          </div>
          <Link
            href="/publicaciones"
            className="shrink-0 rounded-full bg-brand-gold px-6 py-2.5 text-sm font-bold text-brand-navy transition hover:bg-[#d4b467]"
          >
            Explorar la biblioteca
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
