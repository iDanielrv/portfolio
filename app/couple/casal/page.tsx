"use client";

import { useEffect, useState } from "react";
import { useStore } from "../lib/store";
import { sair } from "../lib/api";
import { useSessao } from "../lib/useSessao";
import { Inicio } from "../components/Inicio";
import { Dinheiro } from "../components/Dinheiro";
import { Divisao } from "../components/Divisao";
import { Patrimonio } from "../components/Patrimonio";
import { Metas } from "../components/Metas";
import { Agenda } from "../components/Agenda";
import { RendaFixa } from "../components/RendaFixa";

const NAV = [
  { slug: "inicio", label: "Início" },
  { slug: "dinheiro", label: "Dinheiro" },
  { slug: "divisao", label: "Divisão de contas" },
  { slug: "patrimonio", label: "Patrimônio" },
  { slug: "renda-fixa", label: "Renda fixa" },
  { slug: "metas", label: "Metas" },
  { slug: "agenda", label: "Agenda e afazeres" },
] as const;
type Slug = (typeof NAV)[number]["slug"];

function useHash(): Slug {
  const [slug, setSlug] = useState<Slug>("inicio");
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      setSlug(NAV.find((n) => n.slug === h)?.slug ?? "inicio");
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return slug;
}

export default function CasalPage() {
  const sessao = useSessao();
  const slug = useHash();
  const { store, update, reset } = useStore();
  if (!sessao) return null;

  return (
    <div className="mg">
      <aside className="mg-rail">
        <div>
          <a href="/couple" className="mg-link cs-back">MoDan</a>
          <p className="cs-couple">Casal</p>
          <p className="mg-company-hint">Painel do casal</p>
        </div>
        <nav className="mg-nav" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.slug} href={`#${n.slug}`} aria-current={slug === n.slug ? "page" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="mg-rail-foot">
          <p style={{ margin: "0 0 6px" }}>Afazeres salvos na API. O resto ainda é exemplo, salvo só neste navegador.</p>
          <button type="button" className="mg-link mg-link--move" style={{ padding: 0 }} onClick={reset}>
            Restaurar exemplo
          </button>
          <p style={{ margin: "12px 0 0" }}>
            {sessao.pessoa.nome} ·{" "}
            <button type="button" className="mg-link" style={{ padding: 0 }} onClick={sair}>Sair</button>
          </p>
        </div>
      </aside>
      <main className="mg-main">
        {store && (
          <div className="mg-page">
            {slug === "inicio" && <Inicio s={store} />}
            {slug === "dinheiro" && <Dinheiro s={store} update={update} />}
            {slug === "divisao" && <Divisao s={store} update={update} />}
            {slug === "patrimonio" && <Patrimonio s={store} update={update} />}
            {slug === "renda-fixa" && <RendaFixa s={store} update={update} />}
            {slug === "metas" && <Metas s={store} update={update} />}
            {slug === "agenda" && <Agenda s={store} update={update} />}
          </div>
        )}
      </main>
    </div>
  );
}
