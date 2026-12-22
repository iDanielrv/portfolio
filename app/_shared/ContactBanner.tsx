import { t, type Locale } from "@/lib/labs";

const COPY = {
  title: { pt: "Tem um projeto em mente?", en: "Have a project in mind?" },
  text: {
    pt: "Me conte o que você precisa. Você fala direto com quem vai escrever o código.",
    en: "Tell me what you need. You talk directly to the person who will write the code.",
  },
  button: { pt: "Chamar no WhatsApp", en: "Message on WhatsApp" },
};

/** Convite final das duas homes, logo acima do rodapé. */
export function ContactBanner({ locale, href }: { locale: Locale; href: string }) {
  return (
    <section className="closing">
      <div>
        <h2>{t(COPY.title, locale)}</h2>
        <p>{t(COPY.text, locale)}</p>
      </div>
      <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
        {t(COPY.button, locale)}
      </a>
    </section>
  );
}
