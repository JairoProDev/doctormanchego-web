import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/Section";
import { PublicationsHero } from "@/components/publications/PublicationsHero";
import { FeaturedPublications } from "@/components/publications/FeaturedPublications";
import { PublicationsExplorer } from "@/components/publications/PublicationsExplorer";
import { MagazineShelf } from "@/components/publications/MagazineShelf";
import {
  featuredPublications,
  magazines,
  publicationsCatalog,
  publicationsSorted,
} from "@/data/publications";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Publicaciones y obra científica",
  description:
    "Artículos arbitrados, editoriales, libros y las revistas médicas que dirigió el Dr. Víctor Manchego en Puno y Cusco. PDF, DOI y citas en un solo archivo.",
  alternates: { canonical: "/publicaciones" },
};

export default function PublicacionesPage() {
  const all = publicationsSorted();
  const featured = featuredPublications().slice(0, 3);
  const revistas = magazines();

  return (
    <>
      <PublicationsHero />

      <Section
        variant="elevated"
        eyebrow="Selección editorial"
        title="Lo esencial, en tres lecturas"
        description="Una validación nacional de atención primaria, una revisión sobre terapia neural y la memoria de un encuentro que buscó articular las medicinas del Perú."
      >
        <FeaturedPublications items={featured} />
      </Section>

      <Section
        id="biblioteca"
        eyebrow="Biblioteca completa"
        title="Toda la obra, ordenada y buscable"
        description="Filtre por tipo de publicación, año o tema. Cada ficha incluye resumen, autores, cómo citar y el documento original."
      >
        <PublicationsExplorer items={all} collections={publicationsCatalog.collections} />
        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-brand-navy/50">
          {publicationsCatalog.meta.notaFuentes}
        </p>
      </Section>

      <Section
        id="archivo-editorial"
        variant="navy"
        eyebrow="Archivo editorial · 2002–2007"
        title="La revista que dirigió en Puno"
        description="Seis ediciones de Acta Médica de Puno, órgano científico del Colegio Médico del Perú — Consejo Regional XIV. Portadas, índices y artículos seleccionados, digitalizados para consulta."
      >
        <MagazineShelf items={revistas} />
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-brand-cream/65">
          Durante esos años el Dr. Manchego firmó editoriales, comentarios científicos y artículos
          sobre medicina basada en la evidencia, banco de sangre comunitario, salud materna y
          medicina de altura. Este archivo reúne los fragmentos que se conservaron.
        </p>
      </Section>

      <Section
        variant="soft"
        eyebrow="Identidad académica"
        title="Verificar, leer y citar"
        description="Los perfiles públicos permiten contrastar la producción y acceder a las fuentes originales."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: "ORCID",
              value: "0000-0002-1145-8928",
              href: site.orcid,
              note: "Identificador permanente del autor",
            },
            {
              label: "Google Académico",
              value: "Búsqueda por nombre",
              href: site.googleScholarSearch,
              note: "Trabajos indexados y citas",
            },
            {
              label: "ALICIA · CONCYTEC",
              value: "Producción científica Perú",
              href: site.aliciaAuthor,
              note: "Directorio nacional de investigadores",
            },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-brand-navy/8 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-teal/30 hover:shadow-lg"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                {item.label}
              </p>
              <p className="mt-2 font-serif text-lg font-bold text-brand-navy group-hover:text-brand-teal">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-brand-navy/55">{item.note}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-teal transition group-hover:gap-2">
                Abrir perfil <span aria-hidden>↗</span>
              </span>
            </a>
          ))}
        </div>
      </Section>

      <Section variant="elevated" title={<span className="sr-only">Contacto</span>}>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-navy via-brand-navy-soft to-brand-teal px-6 py-10 text-white sm:px-10">
          <div className="grain absolute inset-0" aria-hidden />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-gold">
              ¿Necesita una copia, una cita o una colaboración?
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold leading-tight sm:text-3xl">
              La obra también está disponible para colegas, estudiantes y pacientes.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-cream/75">
              Para solicitar el documento completo de una edición, coordinar una revisión
              académica o conversar sobre un tema, escriba al consultorio.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contacto"
                className="rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-navy transition hover:bg-[#d4b467]"
              >
                Escribir al consultorio
              </Link>
              <a
                href={`https://wa.me/${site.phoneWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                WhatsApp {site.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
