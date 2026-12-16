import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/Section";
import { PublicationCover } from "@/components/publications/PublicationCover";
import { PublicationCard } from "@/components/publications/PublicationCard";
import { CitationBlock } from "@/components/publications/CitationBlock";
import {
  citationText,
  collectionLabels,
  publicationBySlug,
  publicationKindLabels,
  relatedPublications,
  roleLabels,
} from "@/data/publications";
import { site } from "@/data/site";
import { absoluteUrl } from "@/lib/paths";
import { publicationsCatalog } from "@/data/publications";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publicationsCatalog.items.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pub = publicationBySlug(slug);
  if (!pub) return {};
  const description = pub.resumen.slice(0, 155);
  return {
    title: pub.titulo,
    description,
    alternates: { canonical: `/publicaciones/${pub.slug}` },
    openGraph: {
      title: `${pub.titulo} · Dr. Víctor Manchego`,
      description,
      type: "article",
      images: pub.cover ? [{ url: absoluteUrl(pub.cover), alt: pub.titulo }] : undefined,
    },
  };
}

function jsonLd(pub: ReturnType<typeof publicationBySlug>) {
  if (!pub) return null;
  const base = {
    "@context": "https://schema.org",
    name: pub.titulo,
    headline: pub.titulo,
    description: pub.resumen,
    inLanguage: "es-PE",
    url: absoluteUrl(`/publicaciones/${pub.slug}`),
    image: pub.cover ? absoluteUrl(pub.cover) : undefined,
    author: pub.autores.map((name) => ({ "@type": "Person", name })),
  };
  if (pub.collection === "revistas") {
    return {
      ...base,
      "@type": "PublicationIssue",
      issueNumber: pub.subtitulo,
      datePublished: pub.publicadaEn,
      isPartOf: {
        "@type": "Periodical",
        name: "Acta Médica de Puno",
        issn: pub.issn,
        publisher: { "@type": "Organization", name: "Colegio Médico del Perú" },
      },
    };
  }
  if (pub.collection === "libros") {
    return {
      ...base,
      "@type": "Book",
      datePublished: pub.publicadaEn,
      numberOfPages: pub.paginas,
      publisher: { "@type": "Organization", name: "Colegio Médico del Perú" },
    };
  }
  return {
    ...base,
    "@type": "ScholarlyArticle",
    datePublished: pub.publicadaEn,
    isPartOf: { "@type": "Periodical", name: pub.venue },
    identifier: pub.doi,
    keywords: pub.palabrasClave?.join(", "),
    sameAs: pub.doi ?? pub.url,
  };
}

export default async function PublicacionPage({ params }: Props) {
  const { slug } = await params;
  const pub = publicationBySlug(slug);
  if (!pub) notFound();

  const related = relatedPublications(pub, 3);
  const role = pub.rol ? roleLabels[pub.rol] ?? pub.rol : null;
  const date = new Date(pub.publicadaEn).toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
  });
  const externalUrl = pub.doi ?? pub.url;
  const noteUrl = pub.kind === "divulgacion-blog" ? `/notas/${pub.slug}` : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(pub)) }}
      />

      <section className="relative overflow-hidden border-b border-brand-navy/8 bg-gradient-to-br from-brand-navy via-brand-navy-soft to-brand-teal text-white">
        <div className="grain absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <nav aria-label="Ruta" className="flex flex-wrap items-center gap-2 text-[11px] text-brand-cream/60">
            <Link href="/publicaciones" className="hover:text-brand-gold">
              Publicaciones
            </Link>
            <span aria-hidden>/</span>
            <span className="text-brand-cream/90">{collectionLabels[pub.collection]}</span>
            <span aria-hidden>/</span>
            <span className="text-brand-cream/60">{pub.year}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-gold px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-navy">
              {publicationKindLabels[pub.kind]}
            </span>
            {role ? (
              <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-cream/80">
                {role}
              </span>
            ) : null}
            {pub.paginas ? (
              <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-cream/80">
                {pub.paginas} páginas
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-4xl font-serif text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl lg:text-[2.9rem]">
            {pub.titulo}
          </h1>
          {pub.subtitulo ? (
            <p className="mt-2 text-base font-medium text-brand-gold">{pub.subtitulo}</p>
          ) : null}

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-brand-cream/75">
            <span className="font-semibold text-white">{pub.venue}</span>
            <span className="mx-2 text-brand-cream/30">·</span>
            {date}
            {pub.issn ? (
              <>
                <span className="mx-2 text-brand-cream/30">·</span>
                ISSN {pub.issn}
              </>
            ) : null}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {pub.pdfUrl ? (
              <a
                href={pub.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-navy transition hover:bg-[#d4b467]"
              >
                Abrir PDF completo
              </a>
            ) : null}
            {externalUrl ? (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Ver fuente original ↗
              </a>
            ) : null}
            {noteUrl ? (
              <Link
                href={noteUrl}
                className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Leer en este sitio
              </Link>
            ) : null}
            <a
              href="https://buscadis.com/@dr-victor-manchego?tab=contenido"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Ver en Buscadis
            </a>
          </div>
        </div>
      </section>

      <Section variant="elevated" title={<span className="sr-only">Ficha de la publicación</span>}>
        <div className="grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-14">
          <aside className="mx-auto w-full max-w-[300px] lg:sticky lg:top-24 lg:self-start">
            <PublicationCover publication={pub} priority sizes="300px" />
            <div className="mt-5 rounded-2xl border border-brand-navy/8 bg-brand-cream/50 p-4">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-sage">
                    Publicación
                  </dt>
                  <dd className="mt-0.5 font-medium text-brand-navy">{pub.venueShort}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-sage">
                    Año
                  </dt>
                  <dd className="mt-0.5 font-medium text-brand-navy">{pub.year}</dd>
                </div>
                {pub.paginas ? (
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-sage">
                      Extensión
                    </dt>
                    <dd className="mt-0.5 font-medium text-brand-navy">{pub.paginas} páginas</dd>
                  </div>
                ) : null}
                {pub.doi ? (
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-sage">
                      DOI
                    </dt>
                    <dd className="mt-0.5 break-words">
                      <a
                        href={pub.doi}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-brand-teal hover:underline"
                      >
                        {pub.doi.replace("https://doi.org/", "")}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </aside>

          <div className="min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-teal">
                Autores
              </p>
              <p className="mt-2 text-sm leading-relaxed text-brand-navy/80">
                {pub.autores.join(" · ")}
              </p>
            </div>

            <div className="mt-8">
              <h2 className="font-serif text-2xl font-bold text-brand-navy">Resumen</h2>
              <p className="mt-3 text-pretty leading-relaxed text-brand-navy/80">
                {pub.abstracto ?? pub.resumen}
              </p>
            </div>

            {pub.palabrasClave?.length ? (
              <div className="mt-8">
                <h2 className="font-serif text-xl font-bold text-brand-navy">Palabras clave</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {pub.palabrasClave.map((keyword) => (
                    <li
                      key={keyword}
                      className="rounded-full border border-brand-navy/10 bg-brand-cream/60 px-3 py-1.5 text-xs font-medium text-brand-navy/70"
                    >
                      {keyword}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {pub.contenidoDestacado?.length ? (
              <div className="mt-8">
                <h2 className="font-serif text-xl font-bold text-brand-navy">
                  Contenido destacado de esta edición
                </h2>
                <ul className="mt-3 divide-y divide-brand-navy/8 rounded-2xl border border-brand-navy/8 bg-white">
                  {pub.contenidoDestacado.map((item) => (
                    <li key={item.titulo} className="flex gap-4 p-4">
                      {item.pagina ? (
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-navy/5 text-[11px] font-bold text-brand-navy/60">
                          {item.pagina}
                        </span>
                      ) : null}
                      <div>
                        <p className="font-serif text-[15px] font-bold leading-snug text-brand-navy">
                          {item.titulo}
                        </p>
                        {item.autores ? (
                          <p className="mt-1 text-xs text-brand-navy/55">{item.autores}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8">
              <CitationBlock citation={citationText(pub)} />
            </div>

            {pub.notaEdicion ? (
              <p className="mt-5 rounded-xl border border-brand-gold/25 bg-brand-gold/5 px-4 py-3 text-xs leading-relaxed text-brand-navy/65">
                <span className="font-semibold text-brand-navy">Nota de archivo:</span>{" "}
                {pub.notaEdicion}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3 border-t border-brand-navy/8 pt-6">
              <Link
                href="/publicaciones"
                className="text-sm font-semibold text-brand-teal hover:underline"
              >
                ← Volver a la biblioteca
              </Link>
              <a
                href={`https://wa.me/${site.phoneWhatsapp}?text=${encodeURIComponent(
                  `Hola, quisiera consultar sobre la publicación «${pub.titulo}».`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-brand-navy/60 hover:text-brand-teal"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Section>

      {related.length ? (
        <Section variant="soft" eyebrow="Seguir leyendo" title="Otras publicaciones relacionadas">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PublicationCard key={item.id} publication={item} compact />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
