import { dmSans, sourceSerif } from "@/app/fonts";

export default function LandingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`${dmSans.variable} ${sourceSerif.variable} min-h-full antialiased`}
    >
      <a href="#contenido" className="skip-link">
        Ir al contenido
      </a>
      {children}
    </div>
  );
}