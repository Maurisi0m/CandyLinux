import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Candy Linux — Arch Linux dulce por fuera y preparado para jugar",
  description:
    "Candy Linux es una distribución independiente basada en Arch Linux, rolling release, con instalador gráfico en español, 5 escritorios a elegir, optimización gaming y herramientas de ciberseguridad en Xfce.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Candy Linux",
    description:
      "Linux basado en Arch, rolling release, dulce por fuera y preparado para jugar.",
    type: "website",
    locale: "es_ES",
    siteName: "Candy Linux",
  },
  twitter: {
    card: "summary_large_image",
    title: "Candy Linux",
    description:
      "Linux basado en Arch, rolling release, dulce por fuera y preparado para jugar.",
  },
};

export const viewport: Viewport = {
  themeColor: "#140d17",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={outfit.variable}>
      <body>{children}</body>
    </html>
  );
}
