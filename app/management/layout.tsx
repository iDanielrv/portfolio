import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "../globals.css";

/**
 * Layout raiz do /management.
 *
 * Não há app/layout.tsx: o portfolio vive em app/(site) e app/(site-pt), e o
 * açougue em app/(mabi), cada um com o próprio layout raiz. Este protótipo
 * fica fora deles, em português e sem o JSON-LD do portfolio.
 */

// fonte desenhada para leitura fácil: combina com uma ferramenta de uso diário
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-mg",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Painel de Gestão (teste) — Daniel Ripper Vitorino",
  // protótipo que guarda dados no navegador: não é para busca
  robots: { index: false, follow: false },
  alternates: { canonical: "/management" },
};

export default function GestaoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${atkinson.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
