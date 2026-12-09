import { personDescription, SiteDocument } from "@/app/_shared/SiteDocument";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";

const DESCRIPTION = personDescription("en");

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Daniel Ripper Vitorino — Fullstack Developer",
    template: "%s — Daniel Ripper Vitorino",
  },
  description: DESCRIPTION,
  keywords: [
    "Daniel Ripper Vitorino",
    "Daniel Ripper",
    "Fullstack Developer",
    "React",
    "Next.js",
    "Node.js",
    "Nest.js",
    "TypeScript",
    "Americana",
    "Brazil",
    "Remote contractor",
  ],
  authors: [{ name: "Daniel Ripper Vitorino", url: SITE }],
  creator: "Daniel Ripper Vitorino",
  // /labs e /design redefinem `alternates` inteiro, então o hreflang só vale para a home
  alternates: {
    canonical: "/",
    languages: { en: "/", "pt-BR": "/pt", "x-default": "/" },
  },
  openGraph: {
    type: "profile",
    url: SITE,
    siteName: "Daniel Ripper Vitorino",
    title: "Daniel Ripper Vitorino — Fullstack Developer",
    description: DESCRIPTION,
    locale: "en_US",
    alternateLocale: ["pt_BR"],
  },
  twitter: {
    card: "summary",
    title: "Daniel Ripper Vitorino — Fullstack Developer",
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SiteDocument lang="en">{children}</SiteDocument>;
}
