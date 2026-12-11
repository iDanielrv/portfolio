"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCasal } from "../lib/casal";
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
  { slug: "inicio", label: "Resumo do mês" },
  { slug: "agenda", label: "Agenda e afazeres" },
  { slug: "dinheiro", label: "Dinheiro" },
  { slug: "divisao", label: "Divisão de contas" },
  { slug: "patrimonio", label: "Patrimônio" },
  { slug: "renda-fixa", label: "Renda fixa" },
  { slug: "metas", label: "Metas" },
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
  const { store, erro, acoes } = useCasal();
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
            </a>
          ))}
        </nav>
        <div className="mg-rail-foot">
          <p style={{ margin: 0 }}>
            {sessao.pessoa.nome} ·{" "}
            <button type="button" className="mg-link" style={{ padding: 0 }} onClick={sair}>Sair</button>
          </p>
        </div>
      </aside>
      <main className="mg-main">
        <div className="mg-page">
          {erro && <p role="alert" className="cs-login-erro">{erro}</p>}
          {slug === "inicio" && <ResumoCasal />}
          {slug === "agenda" && <Agenda />}
          {slug !== "inicio" && slug !== "agenda" && !store && <OssoPainel secoes={3} />}
          {store && (
            <>
              {slug === "dinheiro" && <Dinheiro s={store} a={acoes} />}
              {slug === "divisao" && <Divisao s={store} a={acoes} />}
              {slug === "patrimonio" && <Patrimonio s={store} a={acoes} />}
              {slug === "renda-fixa" && <RendaFixa s={store} a={acoes} />}
              {slug === "metas" && <Metas s={store} a={acoes} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
