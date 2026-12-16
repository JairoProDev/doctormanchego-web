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
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[55%] bg-[radial-gradient(ellipse_at_70%_40%,rgba(212,180,103,0.14),transparent_58%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-10 pt-14 sm:gap-12 sm:pb-12 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-10 lg:pb-14 lg:pt-20">
        <div className="max-w-xl lg:pb-6">
          <p className="text-[11px] font-semibold tracking-[0.08em] text-brand-gold/90">
            Archivo {stats.firstYear}–{stats.lastYear} · Puno y Cusco
          </p>

          <h1 className="mt-5 font-serif text-[2.35rem] font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[3.35rem]">
            Veintiséis años de medicina.
            <span className="mt-2 block font-semibold text-brand-gold">
              En papel y en evidencia.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-pretty text-[0.95rem] leading-relaxed text-brand-cream/78 sm:text-base">
            Artículos arbitrados, editoriales y las seis ediciones de Acta Médica de Puno que
            dirigió. Un solo lugar para leer, citar y descargar.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="#biblioteca"
              className="rounded-full bg-brand-gold px-6 py-3 text-sm font-bold text-brand-navy shadow-[0_12px_28px_-12px_rgba(212,180,103,0.65)] transition hover:bg-[#d4b467]"
            >
              Explorar la biblioteca
            </Link>
            <Link
              href="#archivo-editorial"
              className="text-sm font-semibold text-brand-cream/85 underline-offset-4 transition hover:text-white hover:underline"
            >
              Revistas que dirigió
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
          <div className="pointer-events-none absolute inset-x-[8%] bottom-[6%] h-[18%] rounded-[100%] bg-black/45 blur-2xl" aria-hidden />

          <div className="relative mx-auto aspect-[5/4] w-full max-w-[420px] lg:ml-auto lg:max-w-none">
            {covers[1] ? (
              <div
                className="animate-hero-float absolute left-[2%] top-[18%] w-[42%] -rotate-[8deg] opacity-80 [animation-delay:-2.4s]"
                style={{ animationDuration: "9.5s" }}
              >
                <PublicationCover
                  publication={covers[1]}
                  sizes="200px"
                  showSpine={false}
                  className="shadow-[0_24px_48px_-20px_rgba(0,0,0,0.55)]"
                />
              </div>
            ) : null}
            {covers[2] ? (
              <div
                className="animate-hero-float absolute right-[0%] top-[8%] w-[44%] rotate-[7deg] opacity-90 [animation-delay:-1.1s]"
                style={{ animationDuration: "8.2s" }}
              >
                <PublicationCover
                  publication={covers[2]}
                  sizes="210px"
                  className="shadow-[0_28px_52px_-22px_rgba(0,0,0,0.6)]"
                />
              </div>
            ) : null}
            {covers[0] ? (
              <div
                className="animate-hero-float absolute left-[26%] top-[14%] z-10 w-[52%] -rotate-[1deg]"
                style={{ animationDuration: "7.4s" }}
              >
                <PublicationCover
                  publication={covers[0]}
                  priority
                  sizes="280px"
                  className="shadow-[0_32px_60px_-18px_rgba(0,0,0,0.7)] ring-1 ring-white/20"
                />
              </div>
            ) : null}
          </div>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-brand-cream/55 lg:text-right">
            Portadas reales del archivo · {stats.revistas} revistas · {stats.total} piezas
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-brand-navy/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            {[
              [String(stats.total), "publicaciones"],
              [String(stats.academic), "artículos y editoriales"],
              [String(stats.revistas), "revistas dirigidas"],
            ].map(([value, label]) => (
              <div key={label} className="flex items-baseline gap-2">
                <dt className="font-serif text-2xl font-bold text-brand-gold">{value}</dt>
                <dd className="text-[11px] font-medium uppercase tracking-[0.12em] text-brand-cream/55">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cream/45">
            <span>ORCID 0000-0002-1145-8928</span>
            <span className="hidden h-1 w-1 rounded-full bg-brand-gold/70 sm:block" aria-hidden />
            <span className="hidden sm:inline">Acta Médica Peruana</span>
            <span className="hidden h-1 w-1 rounded-full bg-brand-gold/70 md:block" aria-hidden />
            <span className="hidden md:inline">RPMI</span>
          </div>
        </div>
      </div>
    </section>
  );
}
