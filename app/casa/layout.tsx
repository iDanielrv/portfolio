import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "../globals.css";
import "../management/management.css";
import "./casa.css";

/** Exemplo local do painel do casal: não vai para busca nem para o sitemap. */
const atkinson = Atkinson_Hyperlegible({ variable: "--font-mg", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "MoDan",
  robots: { index: false, follow: false },
};

export default function CasaLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${atkinson.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
