"use client";

import { useEffect } from "react";
import "./mabi.css";

const WHATSAPP = "https://wa.me/551971336674";
const pedido = (texto: string) => `${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const PEDIDO_GERAL = pedido("Olá! Vim pelo site e gostaria de fazer um pedido.");
const TELEFONE = "tel:+551922196598";
const COMO_CHEGAR =
  "https://www.google.com/maps/dir/?api=1&destination=Mabi+Carnes,+Av.+Ant%C3%B4nio+Centurione+Boer,+1130,+Americana+-+SP,+13474-040";
const MAPA =
  "https://maps.google.com/maps?q=Mabi+Carnes,+Av.+Ant%C3%B4nio+Centurione+Boer,+1130+-+Jardim+Santa+Eliza,+Americana+-+SP,+13474-040&z=17&hl=pt-BR&output=embed";

const ESPECIALIDADES = [
  {
    selo: "O Carro Chefe",
    estrela: true,
    titulo: "Carnes Nobres",
    texto:
      "Picanha, filé mignon, entrecot e outros cortes nobres para quem não abre mão de um churrasco de respeito.",
    foto: "/mabi/picanha.jpg",
    alt: "Picanha e cortes nobres do açougue Mabi Carnes em Americana",
    pedido: pedido("Olá! Gostaria de saber o preço das carnes nobres."),
  },
  {
    selo: "Burger Night",
    estrela: false,
    titulo: "Hambúrguer Gourmet",
    texto: "Blends artesanais com a proporção certa de gordura para um hambúrguer suculento em casa.",
    foto: "/mabi/burger.jpg",
    alt: "Hambúrguer gourmet artesanal da Mabi Carnes",
    pedido: pedido("Olá! Gostaria de saber o preço do hambúrguer gourmet."),
  },
  {
    selo: "Feito aqui",
    estrela: false,
    titulo: "Linguiças Artesanais",
    texto: "Linguiças artesanais temperadas na medida, perfeitas para abrir o churrasco.",
    foto: "/mabi/linguicas.jpg",
    alt: "Linguiças artesanais da Mabi Carnes em Americana",
    pedido: pedido("Olá! Gostaria de saber o preço das linguiças artesanais."),
  },
];

const DIFERENCIAIS = [
  {
    icone: "workspace_premium",
    titulo: "Carnes Nobres",
    texto: "Uma excelente variedade de cortes nobres, selecionados para o seu churrasco e para o dia a dia.",
  },
  {
    icone: "skillet",
    titulo: "Produtos Artesanais",
    texto: "Hambúrguer gourmet e linguiças artesanais feitos com carne de qualidade.",
  },
  {
    icone: "storefront",
    titulo: "Atacado e Varejo",
    texto: "Atendemos sua casa e também restaurantes, lanchonetes e eventos que compram em quantidade.",
  },
];

export default function MabiPage() {
  useEffect(() => {
    // Dentro da prévia de /labs a barra de rolagem não deve aparecer: o poster
    // é fotografado sem ela, e a troca para o iframe ao vivo saltaria.
    if (window.self !== window.top) {
      document.documentElement.style.scrollbarWidth = "none";
    }

    // Rolagem suave só para âncoras internas válidas (ex.: #hero)
    const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
    const handlers: Array<{ el: HTMLAnchorElement; fn: (e: Event) => void }> = [];
    anchors.forEach((anchor) => {
      const fn = (e: Event) => {
        const id = anchor.getAttribute("href")!;
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      };
      anchor.addEventListener("click", fn);
      handlers.push({ el: anchor, fn });
    });

    const header = document.querySelector<HTMLElement>("header");
    const handleScroll = () => {
      if (!header) return;
      if (window.scrollY > 50) {
        header.classList.add("bg-[#121414]/95");
        header.classList.remove("bg-[#121414]/90");
      } else {
        header.classList.add("bg-[#121414]/90");
        header.classList.remove("bg-[#121414]/95");
      }
    };
    window.addEventListener("scroll", handleScroll);

    return () => {
      handlers.forEach(({ el, fn }) => el.removeEventListener("click", fn));
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Anton&family=Work+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500&display=swap"
        rel="stylesheet"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        rel="stylesheet"
      />

      <div className="font-['Work_Sans'] text-[16px]/[1.6] overflow-x-hidden">
        {/* TopAppBar */}
        <header className="fixed top-0 w-full z-50 bg-[#121414]/90 backdrop-blur-md border-b border-[#5e3f3b] shadow-md">
          <nav className="flex justify-between items-center px-[24px] py-4 max-w-[1280px] mx-auto">
            <a className="flex items-center gap-2" href="#hero" aria-label="Mabi Carnes - início">
              <span className="material-symbols-outlined text-[#ffb4aa]" aria-hidden="true">
                restaurant
              </span>
              <span className="font-[Anton] text-[36px]/[1.2] text-[#ffb4aa] tracking-tight md:text-[48px]/[1.1]">
                MABI
              </span>
            </a>
            <a
              className="font-['JetBrains_Mono'] text-[12px]/[1.2] bg-[#e61919] text-[#fffbff] px-6 py-2 rounded-[0.75rem] font-bold hover:opacity-80 transition-opacity active:scale-95 duration-150 uppercase tracking-widest"
              href={PEDIDO_GERAL}
              target="_blank"
              rel="noopener"
            >
              PEDIR WHATSAPP
            </a>
          </nav>
        </header>

        <main>
          {/* Hero Section */}
          <section
            className="relative min-h-[90vh] flex flex-col items-center justify-center pt-24 pb-[80px] px-[16px] md:px-[24px] md:bg-fixed bg-cover bg-center"
            id="hero"
            style={{ backgroundImage: "url('/madeira.jpg')" }}
          >
            <div className="absolute inset-0 wood-overlay"></div>
            <div className="relative z-10 text-center max-w-4xl mx-auto">
              <img
                alt="Logo Mabi Carnes - açougue em Americana-SP"
                className="w-48 md:w-64 mx-auto mb-10 drop-shadow-2xl"
                src="/mabi/logo.png"
                width={256}
                height={256}
                fetchPriority="high"
              />
              <p className="font-['JetBrains_Mono'] text-[12px]/[1.2] font-medium text-[#ffdf9e] uppercase tracking-widest mb-4">
                A casa das carnes nobres · Americana-SP
              </p>
              <h1 className="font-[Anton] text-[36px]/[1.2] md:text-[64px]/[1.1] md:tracking-[0.02em] text-[#e2e2e2] mb-6 uppercase">
                Açougue em Americana com cortes nobres que transformam seu{" "}
                <span className="text-[#e61919]">churrasco</span>
              </h1>
              <p className="font-['Work_Sans'] text-[18px]/[1.6] text-[#e8bcb6] mb-12 max-w-2xl mx-auto">
                Carnes nobres, hambúrguer gourmet e linguiças artesanais no Jardim Santa Eliza. Atendemos no
                atacado e no varejo. Os melhores cortes você encontra aqui!
              </p>
              <a
                className="inline-flex items-center gap-4 bg-[#fabd00] text-[#6a4e00] px-10 py-6 rounded-[0.25rem] font-[Anton] text-[32px]/[1.2] btn-inner-shadow hover:bg-[#fabd00] transition-all active:scale-95"
                href={PEDIDO_GERAL}
                target="_blank"
                rel="noopener"
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  add_shopping_cart
                </span>
                FAZER PEDIDO VIA WHATSAPP
              </a>
            </div>
          </section>

          {/* Diferenciais */}
          <section className="bg-[#0c0f0f] py-[80px] border-y border-[#5e3f3b]">
            <div className="max-w-[1280px] mx-auto px-[24px]">
              <h2 className="sr-only">Por que comprar na Mabi Carnes</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {DIFERENCIAIS.map((d) => (
                  <div key={d.titulo} className="flex flex-col items-center text-center group">
                    <div className="w-20 h-20 flex items-center justify-center rounded-[0.75rem] bg-[#282a2b] border border-[#5e3f3b] mb-6 group-hover:border-[#ffb4aa] transition-colors">
                      <span className="material-symbols-outlined text-[#ffdf9e] text-4xl" aria-hidden="true">
                        {d.icone}
                      </span>
                    </div>
                    <h3 className="font-[Anton] text-[32px]/[1.2] text-[#e2e2e2] mb-2 uppercase">{d.titulo}</h3>
                    <p className="font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">{d.texto}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Vitrine */}
          <section className="py-[80px] bg-[#121414]" id="especialidades">
            <div className="max-w-4xl mx-auto px-[16px] md:px-[24px]">
              <div className="text-center mb-16">
                <span className="font-['JetBrains_Mono'] text-[12px]/[1.2] font-medium text-[#ffb4aa] uppercase tracking-widest border-b border-[#ffb4aa]/30 pb-2">
                  Nossos produtos
                </span>
                <h2 className="font-[Anton] text-[64px]/[1.1] tracking-[0.02em] mt-4 uppercase">
                  Confira nossas especialidades
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-12">
                {ESPECIALIDADES.map((e, i) => (
                  <div
                    key={e.titulo}
                    className={`premium-card flex flex-col ${i % 2 ? "md:flex-row-reverse" : "md:flex-row"} overflow-hidden rounded-[0.5rem] group`}
                  >
                    <div className="md:w-1/2 h-80 md:h-auto overflow-hidden">
                      <img
                        alt={e.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                        src={e.foto}
                      />
                    </div>
                    <div className="md:w-1/2 p-10 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="px-3 py-1 text-[10px] border border-[#ffdf9e] text-[#ffdf9e] rounded-[0.125rem] uppercase font-bold tracking-tighter">
                          {e.selo}
                        </span>
                        {e.estrela && (
                          <span
                            className="material-symbols-outlined text-[#fabd00] text-sm"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            star
                          </span>
                        )}
                      </div>
                      <h3 className="font-[Anton] text-[48px]/[1.1] text-[#e2e2e2] mb-4 uppercase">{e.titulo}</h3>
                      <p className="font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6] mb-8">{e.texto}</p>
                      <div className="flex items-center justify-between mt-auto gap-4">
                        <span className="font-['Work_Sans'] text-[16px]/[1.6] text-[#ffdf9e]">
                          Consulte o preço do dia
                        </span>
                        <a
                          className="bg-[#e61919] text-[#fffbff] px-6 py-3 rounded-[0.125rem] font-bold uppercase tracking-wider hover:bg-[#930006] transition-colors"
                          href={e.pedido}
                          target="_blank"
                          rel="noopener"
                        >
                          PEDIR
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Localização & Horário */}
          <section className="relative py-[80px] overflow-hidden" id="localizacao">
            <div
              className="absolute inset-0 z-0 opacity-20 grayscale pointer-events-none"
              style={{ backgroundImage: "url('/mabi/location-bg.jpg')", backgroundSize: "cover" }}
            ></div>
            <div className="max-w-[1280px] mx-auto px-[24px] relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                <div>
                  <h2 className="font-[Anton] text-[64px]/[1.1] tracking-[0.02em] text-[#e2e2e2] uppercase mb-8">
                    ONDE NOS ENCONTRAR
                  </h2>
                  <div className="space-y-10">
                    <div className="flex items-start gap-6">
                      <div className="bg-[#e61919] p-3 rounded-[0.75rem] shrink-0">
                        <span className="material-symbols-outlined text-[#fffbff]" aria-hidden="true">
                          location_on
                        </span>
                      </div>
                      <div>
                        <h3 className="font-[Anton] text-[32px]/[1.2] text-[#ffdf9e] uppercase mb-2">
                          Nosso Endereço
                        </h3>
                        <address className="not-italic font-['Work_Sans'] text-[18px]/[1.6] text-[#e2e2e2]">
                          Av. Antônio Centurione Boer, 1130
                          <br />
                          Jardim Santa Eliza - Americana/SP
                          <br />
                          CEP 13474-040
                        </address>
                      </div>
                    </div>
                    <div className="flex items-start gap-6">
                      <div className="bg-[#e61919] p-3 rounded-[0.75rem] shrink-0">
                        <span className="material-symbols-outlined text-[#fffbff]" aria-hidden="true">
                          schedule
                        </span>
                      </div>
                      <div>
                        <h3 className="font-[Anton] text-[32px]/[1.2] text-[#ffdf9e] uppercase mb-2">
                          Horário de Funcionamento
                        </h3>
                        <ul className="font-['Work_Sans'] text-[18px]/[1.6] text-[#e2e2e2] space-y-1">
                          <li>
                            Segunda a Sábado: <span className="font-bold">08h às 19h</span>
                          </li>
                          <li>
                            Domingos e Feriados: <span className="font-bold text-[#ffb4aa]">08h às 13h</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div className="flex items-start gap-6">
                      <div className="bg-[#e61919] p-3 rounded-[0.75rem] shrink-0">
                        <span className="material-symbols-outlined text-[#fffbff]" aria-hidden="true">
                          call
                        </span>
                      </div>
                      <div>
                        <h3 className="font-[Anton] text-[32px]/[1.2] text-[#ffdf9e] uppercase mb-2">Telefones</h3>
                        <ul className="font-['Work_Sans'] text-[18px]/[1.6] text-[#e2e2e2] space-y-1">
                          <li>
                            Fixo:{" "}
                            <a className="font-bold hover:text-[#fabd00]" href={TELEFONE}>
                              (19) 2219-6598
                            </a>
                          </li>
                          <li>
                            WhatsApp:{" "}
                            <a className="font-bold hover:text-[#fabd00]" href={WHATSAPP} target="_blank" rel="noopener">
                              (19) 7133-6674
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Mapa */}
                <div className="rounded-[0.5rem] border border-[#5e3f3b] overflow-hidden bg-[#282a2b]">
                  <iframe
                    className="w-full h-[400px] block"
                    title="Mapa: Mabi Carnes na Av. Antônio Centurione Boer, 1130, Americana-SP"
                    src={MAPA}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{ border: 0 }}
                    allowFullScreen
                  ></iframe>
                  <a
                    className="flex items-center justify-center gap-2 py-3 bg-[#121414] font-['JetBrains_Mono'] text-[12px]/[1.2] text-[#e2e2e2] uppercase font-bold hover:text-[#fabd00] transition-colors"
                    href={COMO_CHEGAR}
                    target="_blank"
                    rel="noopener"
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      directions
                    </span>{" "}
                    Como chegar pelo Google Maps
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Perguntas frequentes */}
          <section className="bg-[#0c0f0f] py-[80px] border-t border-[#5e3f3b]" id="duvidas">
            <div className="max-w-3xl mx-auto px-[16px] md:px-[24px]">
              <h2 className="font-[Anton] text-[48px]/[1.1] text-[#e2e2e2] uppercase mb-10 text-center">
                Perguntas frequentes
              </h2>
              <div className="space-y-4">
                <details className="premium-card rounded-[0.5rem] p-6">
                  <summary className="font-['Work_Sans'] text-[18px]/[1.6] font-bold cursor-pointer text-[#e2e2e2]">
                    Como faço um pedido na Mabi Carnes?
                  </summary>
                  <p className="mt-4 font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">
                    É só chamar no WhatsApp{" "}
                    <a className="text-[#ffdf9e] underline" href={WHATSAPP} target="_blank" rel="noopener">
                      (19) 7133-6674
                    </a>{" "}
                    ou ligar no fixo{" "}
                    <a className="text-[#ffdf9e] underline" href={TELEFONE}>
                      (19) 2219-6598
                    </a>{" "}
                    e dizer quais cortes você quer.
                  </p>
                </details>
                <details className="premium-card rounded-[0.5rem] p-6">
                  <summary className="font-['Work_Sans'] text-[18px]/[1.6] font-bold cursor-pointer text-[#e2e2e2]">
                    Onde fica o açougue?
                  </summary>
                  <p className="mt-4 font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">
                    Na Av. Antônio Centurione Boer, 1130, no Jardim Santa Eliza, em Americana-SP (CEP 13474-040).
                  </p>
                </details>
                <details className="premium-card rounded-[0.5rem] p-6">
                  <summary className="font-['Work_Sans'] text-[18px]/[1.6] font-bold cursor-pointer text-[#e2e2e2]">
                    Qual o horário de funcionamento?
                  </summary>
                  <p className="mt-4 font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">
                    De segunda a sábado, das 8h às 19h. Domingos e feriados, das 8h às 13h.
                  </p>
                </details>
                <details className="premium-card rounded-[0.5rem] p-6">
                  <summary className="font-['Work_Sans'] text-[18px]/[1.6] font-bold cursor-pointer text-[#e2e2e2]">
                    Vocês vendem no atacado?
                  </summary>
                  <p className="mt-4 font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">
                    Sim. A Mabi atende no atacado e no varejo. Para pedidos em quantidade, fale com a gente pelo
                    WhatsApp.
                  </p>
                </details>
              </div>
            </div>
          </section>

          {/* CTA Final */}
          <section className="bg-[#e61919] py-16">
            <div className="max-w-[1280px] mx-auto px-[24px] text-center">
              <h2 className="font-[Anton] text-[48px]/[1.1] text-[#fffbff] uppercase mb-8">
                NÃO DEIXE PARA DEPOIS. GARANTA A MELHOR CARNE AGORA!
              </h2>
              <a
                className="inline-flex items-center gap-4 bg-[#121414] text-[#e2e2e2] px-12 py-5 rounded-[0.25rem] font-[Anton] text-[32px]/[1.2] hover:bg-[#38393a] transition-all shadow-xl active:scale-95"
                href={PEDIDO_GERAL}
                target="_blank"
                rel="noopener"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  message
                </span>
                CHAMAR NO WHATSAPP
              </a>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="w-full pt-[80px] pb-[24px] bg-[#0c0f0f] border-t border-[#5e3f3b]">
          <div className="flex flex-col items-center text-center space-y-4 px-[16px] md:px-[24px] max-w-[1280px] mx-auto">
            <div className="font-[Anton] text-[32px]/[1.2] text-[#ffb4aa] uppercase">MABI CARNES</div>
            <p className="font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6]">A casa das carnes nobres!</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full py-8 text-[#e8bcb6] font-['Work_Sans'] border-y border-[#5e3f3b]/20 mb-8">
              <span>
                Av. Antônio Centurione Boer, 1130
                <br />
                Jd. Santa Eliza - Americana/SP
              </span>
              <span>
                Seg-Sáb: 08h às 19h
                <br />
                Dom e feriados: 08h às 13h
              </span>
              <span>
                <a className="hover:text-[#fabd00] transition-colors" href={TELEFONE}>
                  (19) 2219-6598
                </a>
                <br />
                <a className="hover:text-[#fabd00] transition-colors" href={WHATSAPP} target="_blank" rel="noopener">
                  WhatsApp (19) 7133-6674
                </a>
              </span>
            </div>
            <p className="font-['Work_Sans'] text-[16px]/[1.6] text-[#e8bcb6] opacity-60">
              © 2026 Mabi Distribuidora de Carnes LTDA · CNPJ 10.549.417/0001-61. Todos os direitos reservados.
            </p>
            <div className="flex gap-4 mt-4">
              <a
                className="w-10 h-10 flex items-center justify-center rounded-[0.75rem] bg-[#1e2020] border border-[#5e3f3b] hover:border-[#ffb4aa] transition-colors"
                href="https://www.instagram.com/mabicarnes/"
                target="_blank"
                rel="noopener"
                aria-label="Instagram da Mabi Carnes (@mabicarnes)"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                className="w-10 h-10 flex items-center justify-center rounded-[0.75rem] bg-[#1e2020] border border-[#5e3f3b] hover:border-[#ffb4aa] transition-colors"
                href={WHATSAPP}
                target="_blank"
                rel="noopener"
                aria-label="WhatsApp da Mabi Carnes"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  chat
                </span>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
