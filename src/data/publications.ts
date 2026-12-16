import catalog from "./publications-catalog.json";

export type PublicationKind =
  | "articulo-revista"
  | "reporte-caso"
  | "revision-narrativa"
  | "tesis-doctorado"
  | "editorial"
  | "revista-editor"
  | "libro-memorias"
  | "divulgacion-blog";

export type CollectionId = "articulos" | "editoriales" | "revistas" | "libros" | "divulgacion";

export type PublicationCollection = {
  id: CollectionId;
  label: string;
  short: string;
  description: string;
};

export type HighlightedContent = {
  titulo: string;
  autores?: string;
  pagina?: string;
};

export type Publication = {
  id: string;
  slug: string;
  kind: PublicationKind;
  collection: CollectionId;
  titulo: string;
  subtitulo?: string;
  resumen: string;
  abstracto?: string;
  palabrasClave?: string[];
  venue: string;
  venueShort: string;
  issn?: string;
  year: number;
  publicadaEn: string;
  paginas?: number;
  autores: string[];
  rol?: string;
  doi?: string;
  url?: string;
  pdfUrl?: string;
  cover?: string;
  destacado?: boolean;
  notaEdicion?: string;
  contenidoDestacado?: HighlightedContent[];
  cita?: string;
};

export type PublicationsCatalog = {
  meta: {
    autor: string;
    orcid: string;
    busquedaGoogleAcademico: string;
    indiceAliciaConcytec: string;
    notaFuentes: string;
    compiladoEn: string;
    actualizadoEn: string;
  };
  collections: PublicationCollection[];
  items: Publication[];
};

export const publicationsCatalog = catalog as PublicationsCatalog;

export const publicationKindLabels: Record<PublicationKind, string> = {
  "articulo-revista": "Artículo científico",
  "reporte-caso": "Reporte de caso",
  "revision-narrativa": "Revisión",
  "tesis-doctorado": "Tesis doctoral",
  editorial: "Editorial",
  "revista-editor": "Revista",
  "libro-memorias": "Libro y memorias",
  "divulgacion-blog": "Divulgación",
};

export const roleLabels: Record<string, string> = {
  "autor-principal": "Autor principal",
  "autor-correspondiente": "Autor correspondiente",
  autor: "Autor",
  coautor: "Coautor",
  "autor-editor": "Autor y editor",
  editor: "Editor",
  director: "Director",
  "autor-colaborador": "Autor colaborador",
};

export const collectionLabels: Record<CollectionId, string> = {
  articulos: "Artículos y tesis",
  editoriales: "Editoriales",
  revistas: "Revistas que dirigió",
  libros: "Libros y memorias",
  divulgacion: "Divulgación",
};

export function publicationsSorted(): Publication[] {
  return [...publicationsCatalog.items].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return new Date(b.publicadaEn).getTime() - new Date(a.publicadaEn).getTime();
  });
}

export function academicPublications(): Publication[] {
  return publicationsSorted().filter((p) => p.kind !== "divulgacion-blog");
}

export function blogPublications(): Publication[] {
  return publicationsSorted().filter((p) => p.kind === "divulgacion-blog");
}

export function publicationsByCollection(collection: CollectionId): Publication[] {
  return publicationsSorted().filter((p) => p.collection === collection);
}

export function featuredPublications(): Publication[] {
  return publicationsSorted().filter((p) => p.destacado);
}

export function magazines(): Publication[] {
  return publicationsByCollection("revistas").sort((a, b) => a.year - b.year);
}

export function publicationBySlug(slug: string): Publication | undefined {
  return publicationsCatalog.items.find((p) => p.slug === slug);
}

export function relatedPublications(pub: Publication, limit = 3): Publication[] {
  const sameCollection = publicationsSorted().filter(
    (p) => p.id !== pub.id && p.collection === pub.collection,
  );
  const rest = publicationsSorted().filter(
    (p) => p.id !== pub.id && p.collection !== pub.collection,
  );
  return [...sameCollection, ...rest].slice(0, limit);
}

export function publicationStats() {
  const items = publicationsCatalog.items;
  return {
    total: items.length,
    academic: items.filter((p) => p.collection === "articulos" || p.collection === "editoriales")
      .length,
    revistas: items.filter((p) => p.collection === "revistas").length,
    libros: items.filter((p) => p.collection === "libros").length,
    years: items.map((p) => p.year),
    firstYear: Math.min(...items.map((p) => p.year)),
    lastYear: Math.max(...items.map((p) => p.year)),
  };
}

export function citationText(pub: Publication): string {
  if (pub.cita) return pub.cita;
  return `${pub.autores.join(", ")}. ${pub.titulo}. ${pub.venue}. ${pub.year}.`;
}
