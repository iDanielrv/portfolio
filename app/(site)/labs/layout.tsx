import type { Metadata } from "next";
import { labs } from "@/lib/labs";

const TITLE = "Portfolio — Websites & landing pages";
// sem listar os nichos: a lista envelhece toda vez que uma landing entra
const DESCRIPTION = `${labs.length} landing pages for Brazilian local businesses — client work and demo projects, each with its own art direction. Hand-written HTML and CSS, no framework.`;

export const metadata: Metadata = {
  // o template do layout raiz acrescenta " — Daniel Ripper Vitorino"
  title: TITLE,
  description: DESCRIPTION,
  // sem isto a rota herda o canonical "/" do layout raiz e se declara cópia da home
  alternates: { canonical: "/labs" },
  openGraph: {
    type: "website",
    url: "/labs",
    siteName: "Daniel Ripper Vitorino",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function LabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
