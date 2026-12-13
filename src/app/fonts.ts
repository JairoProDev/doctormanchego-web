import localFont from "next/font/local";

// Fuentes autoalojadas: evita depender de Google Fonts en build y runtime.
export const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  variable: "--font-dm-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
});

export const sourceSerif = localFont({
  src: "./fonts/source-serif-4-latin.woff2",
  variable: "--font-source-serif",
  weight: "400 700",
  style: "normal",
  display: "swap",
});
