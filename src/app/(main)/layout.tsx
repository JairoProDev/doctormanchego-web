import { dmSans, sourceSerif } from "@/app/fonts";
import { TopBar } from "@/components/TopBar";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFab, MobileCtaBar } from "@/components/WhatsAppButton";

export default function MainSiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`${dmSans.variable} ${sourceSerif.variable} flex min-h-full flex-col antialiased`}
    >
      <a href="#contenido" className="skip-link">
        Ir al contenido
      </a>
      <TopBar />
      <SiteHeader />
      <main id="contenido" className="flex-1 pb-16 md:pb-0">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <MobileCtaBar />
    </div>
  );
}
