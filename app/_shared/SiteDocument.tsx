import { EMAIL, GITHUB, INSTAGRAM, LINKEDIN } from "@/lib/contact";
import { SITE } from "@/lib/site";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

/*
 * Documento HTML compartilhado pelas duas homes: (site) em inglês e
 * (site-pt) em português. Cada uma é um layout raiz próprio só para o
 * <html lang> sair certo no HTML do servidor, que é o que buscadores leem.
 */

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

type Lang = "en" | "pt-BR";

const PERSON_TEXT: Record<Lang, { jobTitle: string; description: string; skills: string }> = {
  en: {
    jobTitle: "Fullstack Developer",
    description:
      "Daniel Ripper Vitorino is a fullstack developer in Americana, Brazil, building websites and custom systems with React, Next.js, Node.js and Nest.js. Four years of production experience (Hyundai Autoever, Hybriun); open to remote roles and freelance projects.",
    skills:
      "Building websites and custom systems with React, Next.js, Node.js, Nest.js and TypeScript — available for remote roles and freelance projects.",
  },
  "pt-BR": {
    jobTitle: "Desenvolvedor Fullstack",
    description:
      "Daniel Ripper Vitorino é desenvolvedor fullstack e programador em Americana, SP. Cria sites e sistemas sob medida com React, Next.js, Node.js e Nest.js. Quatro anos de experiência em produção (Hyundai Autoever, Hybriun); aberto a vagas remotas e projetos freelance.",
    skills:
      "Criação de sites e sistemas sob medida com React, Next.js, Node.js, Nest.js e TypeScript — disponível para vagas remotas e projetos freelance.",
  },
};

export function personDescription(lang: Lang) {
  return PERSON_TEXT[lang].description;
}

// schema.org/Person — o mesmo @id nas duas línguas: é uma pessoa só
function personJsonLd(lang: Lang) {
  const t = PERSON_TEXT[lang];
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE}/#person`,
    name: "Daniel Ripper Vitorino",
    alternateName: "Daniel Ripper",
    url: SITE,
    jobTitle: t.jobTitle,
    hasOccupation: {
      "@type": "Occupation",
      name: t.jobTitle,
      occupationalCategory: "15-1252.00",
      skills: t.skills,
    },
    description: t.description,
    email: EMAIL,
    telephone: "+55-19-98341-3233",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Americana",
      addressRegion: "SP",
      addressCountry: "BR",
    },
    worksFor: { "@type": "Organization", name: "Hybriun" },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Faculdade de Americana (FAM)",
    },
    knowsAbout: [
      "React",
      "Next.js",
      "Node.js",
      "Nest.js",
      "TypeScript",
      "Prisma",
      "MySQL",
      "MongoDB",
      "PostgreSQL",
      ".NET",
      "Vue.js",
      "REST APIs",
    ],
    knowsLanguage: ["Portuguese", "English"],
    sameAs: [GITHUB, LINKEDIN, INSTAGRAM],
  };
}

export function SiteDocument({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Instrument Serif / IBM Plex: home (direção Case-first).
            Fraunces / JetBrains Mono: ainda usadas por /labs e /design. */}
        {/* só layouts raiz renderizam este componente, então a fonte vale para o site todo */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Fraunces:ital,wght@0,300;0,400;0,700;1,300;1,700&family=JetBrains+Mono:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd(lang)).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
