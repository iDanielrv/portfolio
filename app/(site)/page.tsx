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
import "./portfolio.css";

// a versão em português fica em app/(site-pt)/pt/page.tsx: mudou aqui, mude lá
const WHATSAPP = whatsappLink(
  "Hi Daniel! I found your portfolio and would like to talk about a project.",
);

export default function Home() {
  return (
    <div className="wrap">
      <header className="bar">
        <div className="bar-mark">DANIEL RIPPER VITORINO</div>
        <ul className="bar-nav">
          <li>
            <a href="#about">About</a>
          </li>
          <li>
            <a href="#work">Work</a>
          </li>
          <li>
            <a href="#experience">Experience</a>
          </li>
          <li>
            <a href="#skills">Skills</a>
          </li>
          <li>
            <a href="#contact">Contact</a>
          </li>
        </ul>
        <Link className="bar-lang" href="/pt" hrefLang="pt-BR" lang="pt-BR">
          Português
        </Link>
      </header>

      {/* ── HERO ── */}
      <section className="hero">
        <h1>
          {/* nome e cargo no h1: é o que buscadores e IAs leem como assunto da página */}
          <span className="hero-kicker">
            Daniel Ripper Vitorino — Fullstack Developer
          </span>
          Four years shipping software that <em>stayed</em> shipped.
        </h1>
        <p className="hero-lede">
          Fullstack developer building websites and custom systems end to end.
          Open to <b>remote roles</b> — and available for <b>freelance projects</b>.
        </p>
        <div className="hero-facts">
          <span>
            <b>Fullstack</b> · React, Next.js, Node.js, Nest.js
          </span>
          <span>
            <b>Websites &amp; custom systems</b> · delivered end to end
          </span>
          <span>
            <b>Remote &amp; freelance</b> (PJ) · GMT-3, US Eastern overlap
          </span>
        </div>
        <div className="hero-cta">
          <a className="btn btn-solid" href="#work">
            See the work
          </a>
          <a
            className="btn btn-ghost"
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
          >
            Message on WhatsApp
          </a>
          <a className="btn btn-ghost" href={`mailto:${EMAIL}`}>
            Email me
          </a>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <h2 className="sec-label" id="about">
        About
      </h2>

      <div className="about reveal">
        <p>
          I&apos;m <b>Daniel Ripper Vitorino</b>, a fullstack developer based in
          Americana, São Paulo, Brazil. For the past four years I&apos;ve built{" "}
          <b>websites and custom systems</b> end to end — from requirements
          gathering to post-go-live support — with <b>React</b>, <b>Next.js</b>,{" "}
          <b>Node.js</b>, <b>Nest.js</b> and <b>TypeScript</b>.
        </p>
        <p>
          I care about software that <em>stays</em> shipped. A reusable
          component layer I designed cut delivery time on new interfaces by
          around <b>30%</b>, and I&apos;ve carried production work in
          environments with structured QA, code review and Git Flow as the norm
          — including two years inside a global automotive group, Hyundai
          Autoever, and ongoing work at Hybriun.
        </p>
        <p>
          Today I also take on <b>independent projects</b>{" "}— building websites
          and custom systems for businesses — working remotely as a contractor
          (PJ), in GMT-3 with overlap with US Eastern hours. I&apos;m open to{" "}
          <b>remote roles and freelance work</b>{" "}alike, and finishing my
          Bachelor&apos;s in Computer Science at Faculdade de Americana (FAM).
        </p>
      </div>

      {/* ── SELECTED WORK ── */}
      <h2 className="sec-label" id="work">
        Selected work
      </h2>

      <article className="case reveal">
        <div className="case-num">01</div>
        <div className="case-body">
          <h3>Açougue MABI — storefront and internal system</h3>
          <div className="case-role">
            Freelance · end to end · client work
          </div>
          <p>
            A premium-cuts butcher shop, from the public page to the counter.
            The landing page carries the shop&apos;s own identity and photographs
            of its own cuts — no stock imagery — and every call to action opens a
            WhatsApp conversation, so orders need no checkout to maintain.
          </p>
          <p>
            Behind it, the shop&apos;s internal system: a desktop app for the
            staff, backed by a REST API and PostgreSQL. First built with
            Electron, Next.js and Nest.js, it is now being migrated to .NET 10
            (WPF and ASP.NET Core) with behavior parity, so the operators never
            notice the switch.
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
            See the live page <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="result">
          <span className="result-big is-word">Live</span>
          <span className="result-cap">
            a real client — the public page is live, and the system behind the
            counter is built by the same developer
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">02</div>
        <div className="case-body">
          <h3>Hybriun — custom software, end to end</h3>
          <div className="case-role">
            Fullstack Developer · 2024 — Present · Remote
          </div>
          <p>
            Requirements gathering through post-go-live support, across several
            production projects at once. Built a reusable component layer that
            became the default starting point for every new interface.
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
            less delivery time on new interfaces, from the shared component
            layer
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">03</div>
        <div className="case-body">
          <h3>Hyundai Autoever — internal corporate systems</h3>
          <div className="case-role">Fullstack Developer · 2022 — 2024</div>
          <p>
            Internal tooling for corporate users at a global automotive group,
            in an environment with structured QA, code review and Git Flow.
            Integrated third-party REST APIs and internal microservices to
            replace manual operational steps.
          </p>
          <div className="stack">
            <span>Vue.js</span>
            <span>Node.js</span>
            <span>Express</span>
            <span>MongoDB</span>
          </div>
        </div>
        <div className="result">
          <span className="result-big is-word">Enterprise</span>
          <span className="result-cap">
            two years inside a global automotive group, with QA, code review and
            Git Flow as the norm
          </span>
        </div>
      </article>

      <article className="case reveal">
        <div className="case-num">04</div>
        <div className="case-body">
          <h3>Labs — storefront studies</h3>
          <div className="case-role">
            Studies &amp; client work · art direction &amp; front-end
          </div>
          <p>
            Landing pages for Brazilian local businesses — butcher, pet shop,
            dental practice, psychology, barbershop and more. Hand-written HTML
            and CSS, with no framework and no component library.
          </p>
          <div className="stack">
            <span>HTML</span>
            <span>CSS</span>
            <span>SVG</span>
            <span>Art direction</span>
          </div>
          <Link className="case-link" href="/labs">
            Open the gallery <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="result">
          <span className="result-big">{labs.length}</span>
          <span className="result-cap">
            complete pages, each a different art direction — the visual range on
            display
          </span>
        </div>
      </article>

      {/* ── EXPERIENCE ── */}
      <h2 className="sec-label" id="experience">
        Experience
      </h2>

      <div className="exp reveal">
        <div className="exp-meta">
          <span className="exp-company">Hybriun</span>
          2024 — Present
          <br />
          Brazil (Remote)
        </div>
        <div>
          <p className="exp-role">Fullstack Developer</p>
          <ul className="exp-bullets">
            <li>
              Deliver end-to-end custom software — requirements gathering,
              architecture, development, testing, and post-go-live support
            </li>
            <li>
              Build RESTful APIs with Nest.js (TypeScript) and responsive
              interfaces with React/Next.js, reducing delivery time by ~30% with
              reusable components
            </li>
            <li>
              Design and version MySQL databases with Prisma ORM, ensuring safe
              migrations and referential integrity
            </li>
            <li>
              Integrate generative AI (GitHub Copilot) into the development
              workflow, boosting productivity and code consistency
            </li>
            <li>
              Maintain and evolve multiple production projects simultaneously,
              prioritizing incident fixes and new features
            </li>
          </ul>
        </div>
      </div>

      <div className="exp reveal">
        <div className="exp-meta">
          <span className="exp-company">Hyundai Autoever</span>
          2022 — 2024
          <br />
          Brazil
        </div>
        <div>
          <p className="exp-role">Fullstack Developer</p>
          <ul className="exp-bullets">
            <li>
              Developed and maintained internal systems with Vue.js on the
              frontend and Node.js/Express on the backend, serving corporate
              users
            </li>
            <li>
              Collaborated with cross-functional teams in an environment with
              structured QA, code review, and Git Flow processes
            </li>
            <li>
              Integrated third-party REST APIs and internal microservices,
              modernizing operational processes
            </li>
            <li>
              Implemented features with MongoDB/Mongoose for flexible
              non-relational data storage
            </li>
          </ul>
        </div>
      </div>

      {/* ── SKILLS ── */}
      <h2 className="sec-label" id="skills">
        Skills
      </h2>

      <div className="skills-group reveal">
        <p className="skills-cat">Technical stack</p>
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
            "REST APIs",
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
        <p className="skills-cat">Tools &amp; workflow</p>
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
        <p className="skills-cat">Soft skills</p>
        <div className="skills-grid">
          {[
            "Autonomy & Ownership",
            "Client Communication",
            "Problem Solving",
            "End-to-end Delivery",
            "Continuous Learning",
          ].map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* ── EDUCATION · LANGUAGES · CONTACT ── */}
      <h2 className="sec-label" id="contact">
        Education, languages &amp; contact
      </h2>

      <div className="cols3 reveal">
        <div>
          <h3>Education</h3>
          <ul className="deflist">
            <li>
              Bachelor&apos;s in Computer Science <span>Expected 2026</span>
            </li>
            <li>
              Faculdade de Americana <span>FAM</span>
            </li>
          </ul>
        </div>

        <div>
          <h3>Languages</h3>
          <ul className="deflist">
            <li>
              Portuguese <span>Native</span>
            </li>
            <li>
              English <span>Advanced</span>
            </li>
          </ul>
        </div>

        <div>
          <h3>Contact</h3>
          <ul className="deflist">
            <li>
              <a href={`mailto:${EMAIL}`}>Email</a> <span>{EMAIL}</span>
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
        <span>Daniel Ripper Vitorino — Fullstack Developer</span>
        <span>Americana, São Paulo — Brazil · Available for work</span>
      </footer>
    </div>
  );
}
