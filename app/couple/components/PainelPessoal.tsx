"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBRL, formatDate, todayISO } from "@/app/couple/shared/format";
import { currentMonth } from "@/app/couple/shared/goals";
import { SectionHead } from "@/app/couple/shared/ui";
import { sair, type Who } from "../lib/api";
import { NOMES, porCategoria, totais, useLancamentos } from "../lib/lancamentos";
import { useSecao } from "../lib/useSecao";
import { useSessao } from "../lib/useSessao";
import { useTarefas } from "../lib/tarefas";
import { hhmm, useCompromissos } from "../lib/compromissos";
import { AgendaLista } from "./AgendaLista";
import { MonthSwitch } from "./bits";
import { CategoryBars } from "./charts";
import { ListaAfazeres } from "./ListaAfazeres";
import { ListaLancamentos, NovoLancamentoForm } from "./Lancamentos";
import { OssoBarras, OssoMini, OssoPainel, OssoTotais } from "./Skeleton";

const SECOES = [
  { slug: "resumo", label: "Resumo" },
  { slug: "agenda", label: "Agenda" },
  { slug: "financeiro", label: "Financeiro" },
  { slug: "afazeres", label: "Afazeres" },
] as const;
const SLUGS = SECOES.map((s) => s.slug);

/** O "management" de cada um: Daniel ou Monique. Tudo salvo na API, separado por pessoa. */
export function PainelPessoal({ pessoa }: { pessoa: Who }) {
  const sessao = useSessao();
  const secao = useSecao(SLUGS);
  const [mes, setMes] = useState(currentMonth);
  const fin = useLancamentos(mes, pessoa);
  const tarefas = useTarefas(pessoa);
  const agenda = useCompromissos();
  if (!sessao) return <OssoPainel />;

  const t = totais(fin.lista ?? []);
  const pendentes = (tarefas.tarefas ?? []).filter((x) => !x.feita);
  const nome = NOMES[pessoa];
  const hoje = todayISO();
  const proximos = (agenda.lista ?? []).filter((c) => (c.dono === pessoa || c.dono === "casal") && c.data >= hoje).slice(0, 5);

  return (
    <div className="mg">
      <aside className="mg-rail">
        <div>
          <Link href="/couple" className="mg-link cs-back">MoDan</Link>
          <p className="cs-couple">{nome}</p>
          <p className="mg-company-hint">Painel {pessoa === "b" ? "da" : "do"} {nome}</p>
        </div>
        <nav className="mg-nav" aria-label="Seções">
          {SECOES.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} aria-current={secao === s.slug ? "page" : undefined}>
              {s.label}
              {s.slug === "afazeres" && pendentes.length ? <span className="mg-count num">{pendentes.length}</span> : null}
            </a>
          ))}
        </nav>
        <div className="mg-rail-foot">
          <p style={{ margin: 0 }}>
            {sessao.pessoa.nome} · <button type="button" className="mg-link" style={{ padding: 0 }} onClick={sair}>Sair</button>
          </p>
        </div>
      </aside>

      <main className="mg-main">
        <div className="mg-page">
          {(fin.erro || tarefas.erro) && <p role="alert" className="cs-login-erro">{fin.erro || tarefas.erro}</p>}

          {secao === "resumo" && (
            <>
              <header className="mg-today">
                <span>{new Date().toLocaleDateString("pt-BR", { weekday: "long" })}</span>
                <h1>{new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</h1>
              </header>
              <MonthSwitch month={mes} onChange={setMes} />
              {fin.lista === null ? <OssoTotais /> : <Totais entrou={t.entrou} saiu={t.saiu} saldo={t.saldo} />}
              <div className="mg-overview">
                <section className="mg-sheet mg-block">
                  <div className="mg-block-head"><h2>Próximos compromissos</h2><a href="#agenda">Agenda</a></div>
                  {agenda.lista === null ? <OssoMini /> : proximos.length ? (
                    <ul className="mg-mini">
                      {proximos.map((c) => (
                        <li key={c.id}>
                          <b className="num">{c.data === hoje ? "Hoje" : formatDate(c.data, { day: "2-digit", month: "2-digit" })}{hhmm(c.hora) ? ` ${hhmm(c.hora)}` : ""} </b>
                          {c.titulo}
                          {c.dono === "casal" && <span className="cs-who"> · casal</span>}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mg-sub">Nada marcado. <a href="#agenda">Marcar um compromisso</a></p>}
                </section>
                <section className="mg-sheet mg-block">
                  <div className="mg-block-head"><h2>Onde foi o dinheiro</h2><a href="#financeiro">Financeiro</a></div>
                  {fin.lista === null ? <OssoBarras /> : <CategoryBars data={porCategoria(fin.lista).slice(0, 5)} />}
                </section>
                <section className="mg-sheet mg-block">
                  <div className="mg-block-head"><h2>Afazeres pendentes ({pendentes.length})</h2><a href="#afazeres">Afazeres</a></div>
                  {tarefas.tarefas === null ? <OssoMini /> : pendentes.length ? (
                    <ul className="mg-mini">
                      {pendentes.slice(0, 5).map((x) => (
                        <li key={x.id}>
                          {x.data && <b className={`num ${x.data < todayISO() ? "mg-out" : ""}`}>{formatDate(x.data, { day: "2-digit", month: "2-digit" })} </b>}
                          {x.texto}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mg-sub">Nada pendente.</p>}
                </section>
              </div>
            </>
          )}

          {secao === "agenda" && (
            <>
              <SectionHead title="Agenda" description={`Compromissos e lembretes ${pessoa === "b" ? "da" : "do"} ${nome}. Os do casal aparecem aqui também.`} />
              <AgendaLista mostra={[pessoa, "casal"]} padrao={pessoa} />
            </>
          )}

          {secao === "financeiro" && (
            <>
              <SectionHead title="Financeiro" description={`Entradas e saídas ${pessoa === "b" ? "da" : "do"} ${nome}: trabalho, empresa e gastos pessoais.`} />
              <MonthSwitch month={mes} onChange={setMes} />
              {fin.lista === null ? <OssoTotais /> : <Totais entrou={t.entrou} saiu={t.saiu} saldo={t.saldo} />}
              <NovoLancamentoForm pessoa={pessoa} onCriar={fin.criar} />
              <div className="mg-group"><h2>Lançamentos do mês</h2><ListaLancamentos lista={fin.lista} onRemover={fin.remover} /></div>
            </>
          )}

          {secao === "afazeres" && (
            <>
              <SectionHead title="Afazeres" description={`O que ${pessoa === "b" ? "a" : "o"} ${nome} precisa fazer.`} />
              <ListaAfazeres dono={pessoa} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export function Totais({ entrou, saiu, saldo }: { entrou: number; saiu: number; saldo: number }) {
  return (
    <div className="mg-sheet mg-totals">
      <div><span>Entrou</span><strong className="mg-in num">{formatBRL(entrou)}</strong></div>
      <div><span>Saiu</span><strong className="mg-out num">{formatBRL(saiu)}</strong></div>
      <div><span>Saldo</span><strong className={`num ${saldo < 0 ? "mg-out" : ""}`}>{formatBRL(saldo)}</strong></div>
    </div>
  );
}
