import Link from "next/link";
import {
  EMAIL,
  GITHUB,
  INSTAGRAM,
  LINKEDIN,
  PHONE_TEXT,
  whatsappLink,
} from "@/lib/contact";
import { labs } from "@/lib/labs";
import "../../(site)/portfolio.css";

// Versão em português de app/(site)/page.tsx: mudou lá, mude aqui.
// Escrita para quem busca em português ("desenvolvedor em Americana",
// "programador em Americana"), não uma tradução palavra por palavra.
const WHATSAPP = whatsappLink(
  "Olá, Daniel! Vi seu portfólio e gostaria de conversar sobre um projeto.",
);

export default function HomePt() {
  return (
    <div className="wrap">
      <header className="bar">
        <div className="bar-mark">DANIEL RIPPER VITORINO</div>
        <ul className="bar-nav">
          <li>
            <a href="#sobre">Sobre</a>
          </li>
          <li>
            <a href="#trabalhos">Trabalhos</a>
          </li>
          <li>
            <a href="#experiencia">Experiência</a>
          </li>
          <li>
            <a href="#habilidades">Habilidades</a>
          </li>
          <li>
            <a href="#contato">Contato</a>
          </li>
        </ul>
        <Link className="bar-lang" href="/" hrefLang="en" lang="en">
          English
        </Link>
      </header>

      {/* ── HERO ── */}
      <section className="hero">
        <h1>
          <span className="hero-kicker">
            Daniel Ripper Vitorino — Desenvolvedor Fullstack em Americana,&nbsp;SP
          </span>
          Quatro anos entregando software que <em>continua</em> no ar.
        </h1>
        <p className="hero-lede">
          Desenvolvedor fullstack e programador em Americana, SP, criando sites
          e sistemas sob medida do começo ao fim. Aberto a <b>vagas remotas</b>{" "}
          — e disponível para <b>projetos freelance</b>.
        </p>
        <div className="hero-facts">
          <span>
            <b>Fullstack</b> · React, Next.js, Node.js, Nest.js
          </span>
          <span>
            <b>Sites e sistemas sob medida</b> · do levantamento ao suporte
          </span>
          <span>
            <b>Remoto e freelance</b> (PJ) · baseado em Americana, SP
          </span>
        </div>
        <div className="hero-cta">
          <a className="btn btn-solid" href="#trabalhos">
            Ver os trabalhos
          </a>
          <a
            className="btn btn-ghost"
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chamar no WhatsApp
          </a>
          <a className="btn btn-ghost" href={`mailto:${EMAIL}`}>
            Enviar e-mail
          </a>
        </div>
      </section>

      {/* ── SOBRE ── */}
      <h2 className="sec-label" id="sobre">
        Sobre
      </h2>

      <div className="about reveal">
        <p>
          Sou <b>Daniel Ripper Vitorino</b>, desenvolvedor fullstack em
          Americana, interior de São Paulo. Há quatro anos construo{" "}
          <b>sites e sistemas sob medida</b> de ponta a ponta — do levantamento
          de requisitos ao suporte depois que o sistema entra no ar — com{" "}
          <b>React</b>, <b>Next.js</b>, <b>Node.js</b>, <b>Nest.js</b> e{" "}
          <b>TypeScript</b>.
        </p>
        <p>
          Me importo com software que <em>continua</em> funcionando depois da
          entrega. Uma camada de componentes reutilizáveis que desenhei reduziu
          em cerca de <b>30%</b> o tempo de entrega de novas telas, e levo
          trabalho para produção em ambientes com QA estruturado, code review e
          Git Flow como padrão — incluindo dois anos dentro de um grupo
          automotivo global, a Hyundai Autoever, e o trabalho atual na Hybriun.
        </p>
        <p>
          Hoje também atendo <b>projetos independentes</b>{" "}— sites e sistemas
          para empresas de Americana e de qualquer lugar do Brasil — trabalhando
          como PJ, de forma remota. Estou aberto tanto a{" "}
          <b>vagas remotas quanto a projetos freelance</b>, e concluindo o
          bacharelado em Ciência da Computação na Faculdade de Americana (FAM).
        </p>
      </div>

      {/* ── TRABALHOS ── */}
      <h2 className="sec-label" id="trabalhos">
        Trabalhos selecionados
      </h2>

      <article className="case reveal">
        <div className="case-num">01</div>
        <div className="case-body">
          <h3>Açougue MABI — site e sistema interno</h3>
          <div className="case-role">
            Freelance · de ponta a ponta · cliente real
          </div>
          <p>
            Um açougue de cortes premium, da página pública ao balcão. A landing
            page traz a identidade da própria loja e fotos dos próprios cortes —
            nada de banco de imagens — e todo botão abre uma conversa no
            WhatsApp, então os pedidos não dependem de um checkout para manter.
          </p>
          <p>
            Por trás dela, o sistema interno da loja: um app desktop para a
            equipe, com API REST e PostgreSQL. Feito primeiro com Electron,
            Next.js e Nest.js, está sendo migrado para .NET 10 (WPF e ASP.NET
            Core) mantendo o mesmo comportamento, para que quem opera nem perceba
            a troca.
          </p>
          <div className="stack">
            <span>Next.js</span>
            <span>Nest.js</span>
            <span>.NET 10</span>
            <span>WPF</span>
            <span>PostgreSQL</span>
            <span>Tailwind CSS</span>
          </div>
          <Link className="case-link" href="/mabi">
            Ver a página no ar <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="result">
          <span className="result-big is-word">No ar</span>
          <span className="result-cap">
            um cliente real — a página pública está no ar, e o sistema do balcão
            é feito pelo mesmo desenvolvedor
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">02</div>
        <div className="case-body">
          <h3>Hybriun — software sob medida, de ponta a ponta</h3>
          <div className="case-role">
            Desenvolvedor Fullstack · 2024 — atual · Remoto
          </div>
          <p>
            Do levantamento de requisitos ao suporte pós-implantação, em vários
            projetos em produção ao mesmo tempo. Criei uma camada de componentes
            reutilizáveis que virou o ponto de partida de toda nova interface.
          </p>
          <div className="stack">
            <span>Nest.js</span>
            <span>TypeScript</span>
            <span>React</span>
            <span>Next.js</span>
            <span>Prisma</span>
            <span>MySQL</span>
          </div>
        </div>
        <div className="result">
          <span className="result-big">~30%</span>
          <span className="result-cap">
            menos tempo de entrega em novas telas, com a camada de componentes
            compartilhada
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">03</div>
        <div className="case-body">
          <h3>Hyundai Autoever — sistemas corporativos internos</h3>
          <div className="case-role">Desenvolvedor Fullstack · 2022 — 2024</div>
          <p>
            Ferramentas internas para usuários corporativos de um grupo
            automotivo global, em um ambiente com QA estruturado, code review e
            Git Flow. Integrei APIs REST de terceiros e microsserviços internos
            para substituir etapas operacionais manuais.
          </p>
          <div className="stack">
            <span>Vue.js</span>
            <span>Node.js</span>
            <span>Express</span>
            <span>MongoDB</span>
          </div>
        </div>
        <div className="result">
          <span className="result-big is-word">Corporativo</span>
          <span className="result-cap">
            dois anos dentro de um grupo automotivo global, com QA, code review
            e Git Flow como padrão
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">04</div>
        <div className="case-body">
          <h3>Labs — estudos de landing pages</h3>
          <div className="case-role">
            Estudos e trabalhos para clientes · direção de arte e front-end
          </div>
          <p>
            Landing pages para negócios locais brasileiros — açougue, pet shop,
            consultório odontológico, psicologia, barbearia e outros. HTML e CSS
            escritos à mão, sem framework e sem biblioteca de componentes.
          </p>
          <div className="stack">
            <span>HTML</span>
            <span>CSS</span>
            <span>SVG</span>
            <span>Direção de arte</span>
          </div>
          <Link className="case-link" href="/labs">
            Abrir a galeria <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="result">
          <span className="result-big">{labs.length}</span>
          <span className="result-cap">
            páginas completas, cada uma com uma direção de arte diferente
          </span>
        </div>
      </article>

      {/* ── EXPERIÊNCIA ── */}
      <h2 className="sec-label" id="experiencia">
        Experiência
      </h2>

      <div className="exp reveal">
        <div className="exp-meta">
          <span className="exp-company">Hybriun</span>
          2024 — atual
          <br />
          Brasil (Remoto)
        </div>
        <div>
          <p className="exp-role">Desenvolvedor Fullstack</p>
          <ul className="exp-bullets">
            <li>
              Entrego software sob medida de ponta a ponta — levantamento de
              requisitos, arquitetura, desenvolvimento, testes e suporte
              pós-implantação
            </li>
            <li>
              Construo APIs RESTful com Nest.js (TypeScript) e interfaces
              responsivas com React/Next.js, reduzindo em ~30% o tempo de
              entrega com componentes reutilizáveis
            </li>
            <li>
              Modelo e versiono bancos MySQL com Prisma ORM, garantindo
              migrações seguras e integridade referencial
            </li>
            <li>
              Uso IA generativa (GitHub Copilot) no fluxo de desenvolvimento,
              aumentando a produtividade e a consistência do código
            </li>
            <li>
              Mantenho e evoluo vários projetos em produção ao mesmo tempo,
              priorizando correções de incidentes e novas funcionalidades
            </li>
          </ul>
        </div>
      </div>

      <div className="exp reveal">
        <div className="exp-meta">
          <span className="exp-company">Hyundai Autoever</span>
          2022 — 2024
          <br />
          Brasil
        </div>
        <div>
          <p className="exp-role">Desenvolvedor Fullstack</p>
          <ul className="exp-bullets">
            <li>
              Desenvolvi e mantive sistemas internos com Vue.js no front-end e
              Node.js/Express no back-end, atendendo usuários corporativos
            </li>
            <li>
              Trabalhei com times multidisciplinares em um ambiente com QA
              estruturado, code review e Git Flow
            </li>
            <li>
              Integrei APIs REST de terceiros e microsserviços internos,
              modernizando processos operacionais
            </li>
            <li>
              Implementei funcionalidades com MongoDB/Mongoose para
              armazenamento flexível de dados não relacionais
            </li>
          </ul>
        </div>
      </div>

      {/* ── HABILIDADES ── */}
      <h2 className="sec-label" id="habilidades">
        Habilidades
      </h2>

      <div className="skills-group reveal">
        <p className="skills-cat">Stack técnica</p>
        <div className="skills-grid">
          {[
            "JavaScript",
            "TypeScript",
            "React",
            "Next.js",
            "Vue.js",
            "Node.js",
            "Nest.js",
            "Express.js",
            "Prisma ORM",
            "MySQL",
            "MongoDB",
            "PostgreSQL",
            ".NET",
            "APIs REST",
            "HTML5",
            "CSS3",
            "Tailwind CSS",
          ].map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="skills-group reveal">
        <p className="skills-cat">Ferramentas e fluxo de trabalho</p>
        <div className="skills-grid">
          {[
            "Git",
            "GitHub",
            "GitHub Copilot",
            "DBeaver",
            "ClickUp",
            "VS Code",
            "Docker",
            "Postman",
          ].map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="skills-group reveal">
        <p className="skills-cat">Competências comportamentais</p>
        <div className="skills-grid">
          {[
            "Autonomia e responsabilidade",
            "Comunicação com o cliente",
            "Resolução de problemas",
            "Entrega de ponta a ponta",
            "Aprendizado contínuo",
          ].map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* ── FORMAÇÃO · IDIOMAS · CONTATO ── */}
      <h2 className="sec-label" id="contato">
        Formação, idiomas e contato
      </h2>

      <div className="cols3 reveal">
        <div>
          <h3>Formação</h3>
          <ul className="deflist">
            <li>
              Bacharelado em Ciência da Computação <span>Conclusão em 2026</span>
            </li>
            <li>
              Faculdade de Americana <span>FAM</span>
            </li>
          </ul>
        </div>

        <div>
          <h3>Idiomas</h3>
          <ul className="deflist">
            <li>
              Português <span>Nativo</span>
            </li>
            <li>
              Inglês <span>Avançado</span>
            </li>
          </ul>
        </div>

        <div>
          <h3>Contato</h3>
          <ul className="deflist">
            <li>
              <a href={`mailto:${EMAIL}`}>E-mail</a> <span>{EMAIL}</span>
            </li>
            <li>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{" "}
              <span>{PHONE_TEXT}</span>
            </li>
            <li>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>{" "}
              <span>iDanielrv</span>
            </li>
            <li>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>{" "}
              <span>daniel-ripperv</span>
            </li>
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>{" "}
              <span>@dnripper</span>
            </li>
          </ul>
        </div>
      </div>

      <footer className="foot">
        <span>Daniel Ripper Vitorino — Desenvolvedor Fullstack</span>
        <span>Americana, São Paulo — Brasil · Disponível para projetos</span>
      </footer>
    </div>
  );
}
