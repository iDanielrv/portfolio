import { personDescription, SiteDocument } from "@/app/_shared/SiteDocument";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";

// Layout raiz da home em português: existe para o <html lang="pt-BR">.
const TITLE = "Daniel Ripper Vitorino — Desenvolvedor Fullstack em Americana, SP";
const DESCRIPTION = personDescription("pt-BR");

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "Daniel Ripper Vitorino",
    "Daniel Ripper",
    "desenvolvedor fullstack",
    "desenvolvedor em Americana",
    "programador em Americana",
    "criação de sites em Americana",
    "sistemas sob medida",
    "React",
    "Next.js",
    "Node.js",
    "Americana",
    "São Paulo",
  ],
  authors: [{ name: "Daniel Ripper Vitorino", url: SITE }],
  creator: "Daniel Ripper Vitorino",
  alternates: {
    canonical: "/pt",
    languages: { en: "/", "pt-BR": "/pt", "x-default": "/" },
  },
  openGraph: {
    type: "profile",
    url: "/pt",
    siteName: "Daniel Ripper Vitorino",
    title: TITLE,
    description: DESCRIPTION,
    locale: "pt_BR",
    alternateLocale: ["en_US"],
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

export default function PtLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SiteDocument lang="pt-BR">{children}</SiteDocument>;
}
