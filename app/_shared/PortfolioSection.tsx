import Link from "next/link";
import { labPoster, labs, labsCopy, labUrl, t, type Locale } from "@/lib/labs";

const COPY = {
  heading: { pt: "Portfólio", en: "Portfolio" },
  title: { pt: "Sites e landing pages", en: "Websites & landing pages" },
  all: { pt: "Ver a galeria completa", en: "Open the full gallery" },
};

/** Vitrine da galeria /labs, usada pelas duas homes logo abaixo do hero. */
export function PortfolioSection({ locale }: { locale: Locale }) {
  return (
    <section id="portfolio" className="folio">
      <h2 className="sec-label">{t(COPY.heading, locale)}</h2>

      <div className="folio-head">
        <p className="folio-title">{t(COPY.title, locale)}</p>
        <Link className="case-link" href="/labs">
          {t(COPY.all, locale)} <span aria-hidden="true">→</span>
        </Link>
      </div>

      <ul className="folio-grid">
        {labs.map((lab) => (
          <li key={lab.slug}>
            <a
              className="folio-card"
              href={labUrl(lab)}
              target="_blank"
              rel="noopener"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- o poster já sai em webp de scripts/make-posters.mjs */}
              <img
                src={labPoster(lab)}
                alt={`${t(labsCopy.previewAlt, locale)} ${lab.name}`}
                width={1105}
                height={760}
                loading="lazy"
                decoding="async"
              />
              <span className="folio-name">{lab.name}</span>
              <span className="folio-seg">
                {t(lab.segment, locale)}
                {lab.client && (
                  <span className="folio-client">
                    {t(labsCopy.clientTag, locale)}
                  </span>
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="folio-note">{t(labsCopy.note, locale)}</p>
    </section>
  );
}
