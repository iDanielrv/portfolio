import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE = "https://www.danielripper.com.br";

const DESCRIPTION =
  "Daniel Ripper Vitorino is a fullstack developer in Americana, Brazil, building websites and custom systems with React, Next.js, Node.js and Nest.js. Four years of production experience (Hyundai Autoever, Hybriun); open to remote roles and freelance projects.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Daniel Ripper Vitorino — Fullstack Developer",
    template: "%s — Daniel Ripper Vitorino",
  },
  description: DESCRIPTION,
  keywords: [
    "Daniel Ripper Vitorino",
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
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: SITE,
    siteName: "Daniel Ripper Vitorino",
    title: "Daniel Ripper Vitorino — Fullstack Developer",
    description: DESCRIPTION,
    locale: "en_US",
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

// Structured data (schema.org/Person) — read by search engines and AI to
// understand who this site is about and link identities via `sameAs`.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Daniel Ripper Vitorino",
  url: SITE,
  jobTitle: "Fullstack Developer",
  hasOccupation: {
    "@type": "Occupation",
    name: "Fullstack Developer",
    occupationalCategory: "15-1252.00",
    skills:
      "Building websites and custom systems with React, Next.js, Node.js, Nest.js and TypeScript — available for remote roles and freelance projects.",
  },
  description: DESCRIPTION,
  email: "danielrippervitorino@gmail.com",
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
    "Vue.js",
    "REST APIs",
  ],
  knowsLanguage: ["Portuguese", "English"],
  sameAs: [
    "https://github.com/iDanielrv",
    "https://www.linkedin.com/in/daniel-ripperv",
    "https://instagram.com/dnripper",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Instrument Serif / IBM Plex: home (direção Case-first).
            Fraunces / JetBrains Mono: ainda usadas por /labs e /design. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Fraunces:ital,wght@0,300;0,400;0,700;1,300;1,700&family=JetBrains+Mono:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
