import type { Metadata } from "next";
import "./globals.css";

/**
 * 404 para URLs que não casam com nenhuma rota.
 *
 * Com vários layouts raiz (app/(site), app/(mabi), app/management) não existe
 * um layout único para compor o 404, então o Next usa este arquivo, que
 * precisa trazer o próprio <html>. Visual mínimo, nas cores do portfolio.
 */
export const metadata: Metadata = {
  title: "404 — Page not found | Daniel Ripper Vitorino",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#E8EAED",
          color: "#11151A",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main style={{ padding: 24, maxWidth: 520 }}>
          <p
            style={{
              margin: 0,
              fontFamily: "ui-monospace, monospace",
              fontSize: 12.5,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#4E5762",
            }}
          >
            404
          </p>
          <h1
            style={{
              margin: "14px 0 0",
              fontFamily: "Georgia, serif",
              fontWeight: 400,
              fontSize: 44,
              lineHeight: 1.05,
            }}
          >
            This page doesn&apos;t exist.
          </h1>
          <p style={{ margin: "18px 0 0", lineHeight: 1.6, color: "#2B333C" }}>
            The link may be old or mistyped.
          </p>
          <p style={{ margin: "28px 0 0" }}>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages --
                este 404 fica fora de qualquer layout raiz: a ida para "/" é
                sempre um carregamento completo, e o <Link> não traria ganho */}
            <a href="/" style={{ color: "#0F3DDE" }}>
              ← Back to the portfolio
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
