import Link from "next/link";
import { PublicationCover } from "./PublicationCover";
import { magazines, publicationStats, publicationsSorted } from "@/data/publications";

export function PublicationsHero() {
  const stats = publicationStats();
  const shelf = magazines();
  const covers = [
    shelf[shelf.length - 1],
    publicationsSorted().find((p) => p.slug === "encuentros-macrorregionales-medicinas-2011"),
    shelf[0],
  ].filter(Boolean);

  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div className="mesh-hero absolute inset-0 opacity-95" aria-hidden />
      <div className="grain absolute inset-0" aria-hidden />
      <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-brand-gold/10 blur-3xl" aria-hidden />
      <div className="absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-brand-teal-light/20 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:py-24">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-brand-gold">
            Obra científica y editorial
          </p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
            Treinta años de medicina, <span className="text-shimmer text-shimmer-animated">en papel y en evidencia</span>.
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-cream/80 sm:text-lg">
            Artículos arbitrados, editoriales y las revistas médicas que el Dr. Manchego dirigió en
            Puno y Cusco. Reunidos por primera vez en un archivo legible, citable y descargable.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#biblioteca"
              className="rounded-full bg-brand-gold px-6 py-3 text-sm font-bold text-brand-navy shadow-lg transition hover:bg-[#d4b467]"
            >
              Explorar la biblioteca
            </Link>
            <Link
              href="#archivo-editorial"
              className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Ver las revistas que dirigió
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {[
              [String(stats.total), "publicaciones"],
              [String(stats.academic), "artículos y editoriales"],
              [String(stats.revistas), "revistas dirigidas"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-serif text-3xl font-bold text-brand-gold">{value}</dt>
                <dd className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brand-cream/60">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative h-[320px] sm:h-[400px] lg:h-[460px]">
            {covers[1] ? (
              <div className="absolute left-[2%] top-[12%] w-[46%] -rotate-6 opacity-90">
                <PublicationCover publication={covers[1]} sizes="220px" showSpine={false} />
              </div>
            ) : null}
            {covers[2] ? (
              <div className="absolute right-[1%] top-[4%] w-[45%] rotate-6">
                <PublicationCover publication={covers[2]} sizes="220px" />
              </div>
            ) : null}
            {covers[0] ? (
              <div className="absolute left-[27%] top-[18%] z-10 w-[50%] rotate-[-1.5deg]">
                <PublicationCover publication={covers[0]} priority sizes="260px" />
              </div>
            ) : null}
            <div className="absolute bottom-[2%] left-[4%] z-20 rounded-2xl border border-white/15 bg-brand-navy/85 px-4 py-3 shadow-2xl backdrop-blur">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                Archivo personal
              </p>
              <p className="mt-1 font-serif text-lg font-bold text-white">
                {stats.firstYear}–{stats.lastYear}
              </p>
              <p className="text-[11px] text-brand-cream/65">Puno · Cusco · Perú</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-brand-navy/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cream/55">
          <span>ORCID 0000-0002-1145-8928</span>
          <span className="hidden h-1 w-1 rounded-full bg-brand-gold sm:block" aria-hidden />
          <span>Acta Médica Peruana</span>
          <span className="hidden h-1 w-1 rounded-full bg-brand-gold sm:block" aria-hidden />
          <span>Revista Peruana de Medicina Integrativa</span>
          <span className="hidden h-1 w-1 rounded-full bg-brand-gold sm:block" aria-hidden />
          <span>Acta Médica de Puno</span>
        </div>
      </div>
    </section>
  );
}
