import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import "../../globals.css";

/**
 * Layout raiz do /mabi.
 *
 * O site do açougue tem layout raiz próprio, separado do portfolio (app/(site)),
 * por três motivos: a página é em português (`lang="pt-BR"`), não deve carregar
 * o JSON-LD `Person` do Daniel (ela é do cliente, não do desenvolvedor) e não
 * precisa das fontes do portfolio. Navegar entre os dois layouts faz um
 * carregamento completo de página, o que aqui não importa: são sites distintos.
 */

const TITLE = "Açougue MABI - Cortes Premium & Artesanais";
const DESCRIPTION =
  "Açougue de cortes premium com pedido direto pelo WhatsApp. Picanha, costela, burger artesanal e mais, com procedência garantida.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // título do cliente, sem o sufixo do portfolio
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/mabi" },
  // Vitrine do caso no portfolio, fora do Google: o site oficial do cliente vai
  // para mabicarnes.com.br (repo iDanielrv/mabi-site) e esta cópia não deve
  // disputar com ele na busca. Também fica fora do sitemap.
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    url: "/mabi",
    siteName: "Açougue MABI",
    title: TITLE,
    description: DESCRIPTION,
    locale: "pt_BR",
    images: [{ url: "/mabi/logo.png", alt: "Logo do Açougue MABI" }],
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function MabiLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
