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

const TITLE = "Mabi Carnes | Açougue em Americana-SP - Carnes Nobres, Atacado e Varejo";
const DESCRIPTION =
  "Mabi Carnes, a casa das carnes nobres em Americana-SP. Atacado e varejo, hambúrguer gourmet e linguiças artesanais. Av. Antônio Centurione Boer, 1130 - Jd. Santa Eliza. Peça pelo WhatsApp.";
const OG_TITLE = "Mabi Carnes | A casa das carnes nobres em Americana-SP";
const OG_DESCRIPTION =
  "Carnes nobres, hambúrguer gourmet e linguiças artesanais. Atacado e varejo. Peça pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // título do cliente, sem o sufixo do portfolio
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/mabi" },
  robots: { index: true, follow: true },
  icons: { icon: "/mabi/logo.png" },
  openGraph: {
    type: "website",
    url: "/mabi",
    siteName: "Mabi Carnes",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    locale: "pt_BR",
    images: [{ url: "/mabi/logo.png", alt: "Logo da Mabi Carnes" }],
  },
  twitter: { card: "summary", title: OG_TITLE, description: OG_DESCRIPTION },
};

export const viewport = { themeColor: "#121414" };

// Dados estruturados: informam ao Google endereço, horário e telefone
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ButcherShop",
  name: "Mabi Carnes",
  legalName: "Mabi Distribuidora de Carnes LTDA",
  slogan: "A casa das carnes nobres!",
  description:
    "Açougue em Americana-SP com atacado e varejo, carnes nobres, hambúrguer gourmet e linguiças artesanais.",
  url: `${SITE}/mabi`,
  image: `${SITE}/mabi/logo.png`,
  telephone: "+55-19-2219-6598",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Av. Antônio Centurione Boer, 1130 - Jardim Santa Eliza",
    addressLocality: "Americana",
    addressRegion: "SP",
    postalCode: "13474-040",
    addressCountry: "BR",
  },
  areaServed: { "@type": "City", name: "Americana" },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "19:00",
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "08:00", closes: "13:00" },
  ],
  sameAs: ["https://www.instagram.com/mabicarnes/"],
};

export default function MabiLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        {children}
      </body>
    </html>
  );
}
