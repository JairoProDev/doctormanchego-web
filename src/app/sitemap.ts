import type { MetadataRoute } from "next";
import { getAllLandingSlugs } from "@/data/landings";
import { publicationsCatalog } from "@/data/publications";
import { services } from "@/data/services";
import { siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const staticPaths = [
    "",
    "/servicios",
    "/trayectoria",
    "/publicaciones",
    "/notas/plantas-medicinales-medicina-integrativa",
    "/notas/secuelas-covid-19",
    "/ubicacion",
    "/contacto",
  ];
  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.75,
  }));

  for (const slug of getAllLandingSlugs()) {
    entries.push({
      url: `${base}/c/${slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  for (const s of services) {
    entries.push({
      url: `${base}/servicios/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const publication of publicationsCatalog.items) {
    entries.push({
      url: `${base}/publicaciones/${publication.slug}`,
      lastModified: new Date(publication.publicadaEn),
      changeFrequency: "yearly",
      priority: publication.destacado ? 0.7 : 0.55,
    });
  }

  return entries;
}
