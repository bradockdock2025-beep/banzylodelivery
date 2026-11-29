import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";

// Corpo/UI.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Títulos — o hero usa 900 itálico, como no template.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Banzylo Delivery — Entregas rápidas e seguras em Angola",
    template: "%s · Banzylo Delivery",
  },
  description:
    "Recolhemos. Transportamos. Entregamos. A solução de entregas rápida e segura para particulares, comerciantes e empresas em toda a Angola.",
  openGraph: {
    title: "Banzylo Delivery — Mais perto de si, sempre!",
    description: "Recolhemos. Transportamos. Entregamos. Entregas rápidas e seguras em toda a Angola.",
    locale: "pt_AO",
    type: "website",
    images: ["/delivery/people/hero-estafeta-carrinha.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050404",
};

// Layout raiz mínimo: o Delivery tem o seu shell em app/(delivery)/layout.tsx
// e o código herdado da loja em app/(shop)/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-AO" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
