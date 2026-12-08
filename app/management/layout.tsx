import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

/**
 * Layout raiz do /management.
 *
 * Não há app/layout.tsx: o portfolio vive em app/(site) e o açougue em
 * app/(mabi), cada um com o próprio layout raiz. Este protótipo fica fora dos
 * dois, em português e sem o JSON-LD do portfolio.
 */

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Painel de Gestão (teste) — Daniel Ripper Vitorino",
  // protótipo que guarda dados no navegador: não é para busca
  robots: { index: false, follow: false },
  alternates: { canonical: "/management" },
};

export default function GestaoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
