import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { site } from "@/data/site";
import { buscadisProfileUrl, publicPath } from "@/lib/paths";

export const metadata: Metadata = {
  title: "Avance del consultorio",
  description:
    "Tablero de avance del consultorio del Dr. Víctor Manchego: sitio, publicaciones, Buscadis, redes y siguientes pasos.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/avance" },
};

const liveLinks = [
  {
    title: "Sitio del consultorio",
    text: "Servicios, trayectoria, publicaciones, ubicación D2A y WhatsApp 939.",
    href: "/",
    external: false,
  },
  {
    title: "Archivo científico",
    text: "16 piezas, de 2002 a 2024, con PDF y cita.",
    href: "/publicaciones",
    external: false,
  },
  {
    title: "Perfil Buscadis",
    text: "20 servicios y 26 piezas de contenido, con la dirección actual.",
    href: buscadisProfileUrl,
    external: true,
  },
  {
    title: "WhatsApp de citas",
    text: "Línea del consultorio: 939 247 994.",
    href: "https://wa.me/51939247994",
    external: true,
  },
];

const shots = [
  { src: "/avance/01-web-inicio.webp", alt: "Inicio del sitio", caption: "Inicio del sitio" },
  { src: "/avance/04-web-publicaciones.webp", alt: "Archivo de publicaciones", caption: "Publicaciones" },
  { src: "/avance/02-web-servicios.webp", alt: "Catálogo de servicios", caption: "20 servicios" },
  { src: "/avance/03-web-trayectoria.webp", alt: "Trayectoria", caption: "Trayectoria" },
  { src: "/avance/11-buscadis-perfil.webp", alt: "Perfil Buscadis", caption: "Buscadis, 20 servicios" },
  { src: "/avance/12-buscadis-contenido.webp", alt: "Contenido en Buscadis", caption: "Buscadis, pestaña Contenido" },
  { src: "/avance/10-ficha-publicacion.webp", alt: "Ficha de un artículo", caption: "Ficha de un artículo" },
  { src: "/avance/05-web-ubicacion.webp", alt: "Ubicación D2A", caption: "Ubicación D2A" },
  { src: "/avance/07-landing-ecografia.webp", alt: "Página de ecografía", caption: "Campaña de ecografía" },
  { src: "/avance/08-landing-dolor.webp", alt: "Página de dolor", caption: "Campaña de dolor" },
];

const photos = [
  { src: "/avance/premio-doctor.webp", alt: "Placa de doctorado", caption: "Doctorado" },
  { src: "/avance/premio-25-anios.webp", alt: "Reconocimiento de 25 años", caption: "Reconocimiento 2025" },
  { src: "/avance/premio-radiologia.webp", alt: "Especialista en radiología", caption: "Radiología" },
  { src: "/avance/ecografo.webp", alt: "Ecógrafo Mindray", caption: "Ecógrafo del consultorio" },
  { src: "/avance/sala.webp", alt: "Sala del consultorio", caption: "Sala de atención" },
  { src: "/avance/banner-puerta.webp", alt: "Llegada al segundo piso", caption: "Llegada al segundo piso" },
];

const nextSteps = [
  {
    title: "Google, Doctoralia y Facebook",
    text: "Dejar la misma dirección D2A y el mismo WhatsApp 939 en todas las fichas.",
  },
  {
    title: "WhatsApp que responde",
    text: "Textos del 939, asistente de citas y una prueba real de punta a punta.",
  },
  {
    title: "Fotos del catálogo",
    text: "Renovar las imágenes de servicios en la web y en Buscadis con fotos del consultorio.",
  },
  {
    title: "Reseñas y origen de pacientes",
    text: "Pedir la primera reseña y anotar de dónde llegó cada paciente nuevo.",
  },
];

function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-brand-navy/8 bg-white shadow-sm">
      <Image
        src={publicPath(src)}
        alt={alt}
        width={1200}
        height={800}
        className="h-52 w-full object-cover object-top sm:h-64"
      />
      <figcaption className="px-4 py-3 text-sm font-medium text-brand-navy">{caption}</figcaption>
    </figure>
  );
}

export default function AvancePage() {
  return (
    <>
      <PageHero
        eyebrow="Avance del consultorio · 31 de diciembre de 2026"
        title="Lo que ya está hecho, listo para abrir"
        description="Este tablero reúne el sitio, las publicaciones, Buscadis, las redes y las piezas nuevas del consultorio. Cada enlace se puede comprobar ahora."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/publicaciones"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-navy"
          >
            Ver publicaciones
          </Link>
          <a
            href="#qr"
            className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white"
          >
            QR de recepción
          </a>
        </div>
      </PageHero>

      <Section
        eyebrow="Abrir ahora"
        title="Cuatro pruebas claras"
        description="Si hay internet, empiece por estas. Son las que un paciente o un colega puede abrir desde el celular."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {liveLinks.map((item) => {
            const className =
              "card-lift block rounded-2xl border border-brand-navy/8 bg-white p-5 shadow-sm";
            const body = (
              <>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-teal">En línea</p>
                <h3 className="mt-2 font-serif text-xl font-bold text-brand-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-navy/70">{item.text}</p>
              </>
            );
            return item.external ? (
              <a key={item.title} href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
                {body}
              </a>
            ) : (
              <Link key={item.title} href={item.href} className={className}>
                {body}
              </Link>
            );
          })}
        </div>
        <ul className="mt-6 grid gap-2 text-sm text-brand-navy/80 sm:grid-cols-2">
          <li>48 páginas del sitio respondieron hoy</li>
          <li>20 servicios en la web y en Buscadis</li>
          <li>16 publicaciones catalogadas y 13 PDF de lectura</li>
          <li>Agenda con horarios reales de recepción</li>
        </ul>
      </Section>

      <Section
        variant="elevated"
        eyebrow="Capturas de hoy"
        title="Así se ve el consultorio en línea"
        description="Las capturas corresponden al 31 de diciembre. Si una red falla, estas imágenes muestran lo que estaba publicado."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {shots.map((shot) => (
            <Shot key={shot.src} {...shot} />
          ))}
        </div>
      </Section>

      <Section
        eyebrow="Trayectoria visible"
        title="Premios, equipos y consultorio"
        description="Estas fotos ya forman parte del archivo del consultorio y se usan para mostrar su trabajo con seriedad."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <Shot key={photo.src} {...photo} />
          ))}
        </div>
      </Section>

      <Section
        id="qr"
        variant="soft"
        eyebrow="Recepción"
        title="QR con el logo del consultorio"
        description="El código abre el WhatsApp 939. El centro lleva la marca del consultorio, no una foto. La tarjeta se puede imprimir y dejar en recepción."
      >
        <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <figure className="overflow-hidden rounded-3xl border border-brand-navy/8 bg-white p-4 shadow-sm">
            <Image
              src={publicPath("/avance/tarjeta-qr-recepcion.png")}
              alt="Tarjeta de recepción con QR y logo del consultorio"
              width={1080}
              height={1350}
              className="mx-auto h-auto w-full max-w-md"
            />
          </figure>
          <div className="space-y-4">
            <div className="rounded-2xl border border-brand-navy/8 bg-white p-5">
              <h3 className="font-serif text-xl font-bold text-brand-navy">Descargas</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a className="font-medium text-brand-teal underline-offset-2 hover:underline" href={publicPath("/avance/tarjeta-qr-recepcion.png")} download>
                    Tarjeta para imprimir
                  </a>
                </li>
                <li>
                  <a className="font-medium text-brand-teal underline-offset-2 hover:underline" href={publicPath("/avance/qr-whatsapp-citas.png")} download>
                    QR de WhatsApp 939
                  </a>
                </li>
                <li>
                  <a className="font-medium text-brand-teal underline-offset-2 hover:underline" href={publicPath("/avance/qr-sitio-web.png")} download>
                    QR del sitio web
                  </a>
                </li>
                <li>
                  <a className="font-medium text-brand-teal underline-offset-2 hover:underline" href={publicPath("/avance/qr-buscadis.png")} download>
                    QR del perfil Buscadis
                  </a>
                </li>
              </ul>
            </div>
            <p className="text-sm leading-relaxed text-brand-navy/70">
              Dirección para el paciente: {site.addressFull}. {site.entranceNote}
            </p>
          </div>
        </div>
      </Section>

      <Section
        variant="elevated"
        eyebrow="Redes"
        title="Dónde ya lo encuentran"
        description="Facebook tiene 767 seguidores y piezas recientes. Instagram y YouTube están vivos. El trabajo siguiente es alinear número, dirección y contenido nuevo."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Shot src="/avance/01-facebook-inicio.webp" alt="Facebook del consultorio" caption="Facebook, 767 seguidores" />
          <Shot src="/avance/04-instagram.webp" alt="Instagram del doctor" caption="Instagram @dr.victormanchego" />
          <Shot src="/avance/17-facebook.webp" alt="Captura de Facebook" caption="Facebook, vista de visita" />
          <Shot src="/avance/05-youtube.webp" alt="Canal de YouTube" caption="YouTube, canal existente" />
        </div>
      </Section>

      <Section
        eyebrow="Siguientes 14 días"
        title="Lo que sigue, en orden"
        description="La casa digital ya se puede mostrar. El siguiente tramo cierra el camino del paciente: que lo encuentren, escriban y queden citados."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {nextSteps.map((step, index) => (
            <article key={step.title} className="rounded-2xl border border-brand-navy/8 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">Paso {index + 1}</p>
              <h3 className="mt-2 font-serif text-xl font-bold text-brand-navy">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-navy/70">{step.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-brand-navy/70">
          También queda preparado el uso de Publicadis como suite del consultorio: editar el sitio,
          crear contenido, publicar y configurar el WhatsApp. Eso se abre por etapas, después de
          dejar cerrados los datos, las fotos y la respuesta de citas.
        </p>
      </Section>
    </>
  );
}
