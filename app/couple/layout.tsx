import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "../globals.css";
import "./shared/painel.css";
import "./couple.css";

/** MoDan, o painel do casal: não vai para busca nem para o sitemap. */
const atkinson = Atkinson_Hyperlegible({ variable: "--font-mg", subsets: ["latin"], weight: ["400", "700"] });

export const viewport: Viewport = { colorScheme: "light", themeColor: "#eceff3" };

export const metadata: Metadata = {
  title: "MoDan",
  robots: { index: false, follow: false },
};

export default function CoupleLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${atkinson.variable} h-full antialiased`}>
      <body className="min-h-full cs-body">{children}</body>
    </html>
  );
}
