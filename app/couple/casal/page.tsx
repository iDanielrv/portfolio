"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "../lib/store";
import { sair } from "../lib/api";
import { useSessao } from "../lib/useSessao";
import { ResumoCasal } from "../components/ResumoCasal";
import { Dinheiro } from "../components/Dinheiro";
import { Divisao } from "../components/Divisao";
import { Patrimonio } from "../components/Patrimonio";
import { Metas } from "../components/Metas";
import { Agenda } from "../components/Agenda";
import { RendaFixa } from "../components/RendaFixa";
import { OssoPainel } from "../components/Skeleton";

const NAV = [
  { slug: "inicio", label: "Resumo do mês", exemplo: false },
  { slug: "agenda", label: "Agenda e afazeres", exemplo: false },
  { slug: "dinheiro", label: "Dinheiro", exemplo: true },
  { slug: "divisao", label: "Divisão de contas", exemplo: true },
  { slug: "patrimonio", label: "Patrimônio", exemplo: true },
  { slug: "renda-fixa", label: "Renda fixa", exemplo: true },
  { slug: "metas", label: "Metas", exemplo: true },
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
  if (!sessao) return <OssoPainel secoes={7} />;

  return (
    <div className="mg">
      <aside className="mg-rail">
        <div>
          <Link href="/couple" className="mg-link cs-back">MoDan</Link>
          <p className="cs-couple">Casal</p>
          <p className="mg-company-hint">Painel do casal</p>
        </div>
        <nav className="mg-nav" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.slug} href={`#${n.slug}`} aria-current={slug === n.slug ? "page" : undefined}>
              {n.label}
              {n.exemplo && <span className="cs-exemplo">exemplo</span>}
            </a>
          ))}
        </nav>
        <div className="mg-rail-foot">
          <p style={{ margin: "0 0 6px" }}>Resumo e afazeres vêm da API. As seções marcadas como exemplo ainda usam dados fictícios deste navegador.</p>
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
            {slug === "inicio" && <ResumoCasal />}
            {slug === "dinheiro" && <Dinheiro s={store} update={update} />}
            {slug === "divisao" && <Divisao s={store} update={update} />}
            {slug === "patrimonio" && <Patrimonio s={store} update={update} />}
            {slug === "renda-fixa" && <RendaFixa s={store} update={update} />}
            {slug === "metas" && <Metas s={store} update={update} />}
            {slug === "agenda" && <Agenda />}
          </div>
        )}
      </main>
    </div>
  );
}
