"use client";

import Link from "next/link";
import { formatDate, todayISO } from "@/app/couple/shared/format";
import { sair } from "./lib/api";
import { useSessao } from "./lib/useSessao";
import { useTarefas, type Dono, type Tarefa } from "./lib/tarefas";
import { OssoCard, OssoHub } from "./components/Skeleton";

const CARDS: { dono: Dono; nome: string; href: string; extra?: string }[] = [
  { dono: "a", nome: "Daniel", href: "/couple/daniel" },
  { dono: "casal", nome: "Casal", href: "/couple/casal", extra: "Dinheiro, divisão, metas e agenda" },
  { dono: "b", nome: "Monique", href: "/couple/monique" },
];

export default function Escolha() {
  const sessao = useSessao();
  const { tarefas, erro } = useTarefas();
  if (!sessao) return <OssoHub />;

  const hoje = todayISO();
  return (
    <div className="mg cs-page">
      <div className="cs-hub">
      <header className="cs-hub-head">
        <div>
          <p className="cs-couple">MoDan</p>
          <h1>Olá, {sessao.pessoa.nome}</h1>
        </div>
        <button type="button" className="mg-link" onClick={sair}>Sair</button>
      </header>
      {erro && <p role="alert" className="cs-login-erro">{erro}</p>}

      <nav className="cs-hub-cards" aria-label="Escolha um espaço">
        {CARDS.map((c) => {
          const pendentes = (tarefas ?? []).filter((t) => t.dono === c.dono && !t.feita);
          return (
            <Link key={c.dono} href={c.href} className={`mg-sheet cs-hub-card ${c.dono === "casal" ? "cs-hub-card--casal" : ""}`}>
              <h2>{c.nome}</h2>
              {c.extra && <p className="mg-sub">{c.extra}</p>}
              {tarefas === null ? <OssoCard /> : <>
              <p className="cs-hub-count num">
                {pendentes.length === 0 ? "Nada pendente" : `${pendentes.length} ${pendentes.length === 1 ? "afazer pendente" : "afazeres pendentes"}`}
              </p>
              <ul className="cs-hub-preview">
                {pendentes.slice(0, 3).map((t: Tarefa) => (
                  <li key={t.id}>
                    {t.data && <b className={`num ${t.data < hoje ? "mg-out" : ""}`}>{t.data === hoje ? "Hoje" : formatDate(t.data, { day: "2-digit", month: "2-digit" })}</b>} {t.texto}
                  </li>
                ))}
              </ul>
              </>}
              <span className="cs-hub-go">Abrir</span>
            </Link>
          );
        })}
      </nav>
      </div>
    </div>
  );
}
