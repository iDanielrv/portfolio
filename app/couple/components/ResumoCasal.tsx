"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBRL } from "@/app/couple/shared/format";
import { currentMonth } from "@/app/couple/shared/goals";
import { SectionHead } from "@/app/couple/shared/ui";
import type { Who } from "../lib/api";
import { NOMES, porCategoria, totais, useLancamentos } from "../lib/lancamentos";
import { useTarefas } from "../lib/tarefas";
import { MonthSwitch } from "./bits";
import { CategoryBars } from "./charts";
import { ListaLancamentos } from "./Lancamentos";
import { Totais } from "./PainelPessoal";
import { OssoBarras, OssoLista, OssoTotais } from "./Skeleton";

/** Junta o financeiro do Daniel e o da Monique num resumo do mês, mais os afazeres dos três. */
export function ResumoCasal() {
  const [mes, setMes] = useState(currentMonth);
  const { lista, erro } = useLancamentos(mes);
  const { tarefas } = useTarefas();
  const todos = lista ?? [];
  const t = totais(todos);
  const pendentes = (d: string) => (tarefas ?? []).filter((x) => x.dono === d && !x.feita).length;
  const contasCasal = todos.filter((l) => l.doCasal).reduce((s, l) => s + l.valor, 0);

  return (
    <>
      <SectionHead title="Resumo do casal" description="O mês do Daniel e da Monique juntos, para vocês se organizarem." />
      {erro && <p role="alert" className="cs-login-erro">{erro}</p>}
      <MonthSwitch month={mes} onChange={setMes} />
      {lista === null ? <OssoTotais /> : <Totais entrou={t.entrou} saiu={t.saiu} saldo={t.saldo} />}
      {contasCasal > 0 && <p className="cs-hint num">Contas do casal no mês: <b>{formatBRL(contasCasal)}</b></p>}

      {lista === null ? (
        <div className="mg-sheet" style={{ marginBottom: 24 }}><OssoLista linhas={3} valor data={false} /></div>
      ) : (
      <div className="mg-sheet" style={{ overflowX: "auto", marginBottom: 24 }}>
        <table className="cs-table">
          <thead>
            <tr><th>Quem</th><th className="r">Entrou</th><th className="r">Saiu</th><th className="r">Saldo</th><th className="r">Afazeres</th></tr>
          </thead>
          <tbody>
            {(["a", "b"] as Who[]).map((p) => {
              const tp = totais(todos.filter((l) => l.pessoa === p));
              return (
                <tr key={p}>
                  <td><Link href={p === "a" ? "/couple/daniel" : "/couple/monique"} style={{ color: "var(--pen)", fontWeight: 700 }}>{NOMES[p]}</Link></td>
                  <td className="r num mg-in">{formatBRL(tp.entrou)}</td>
                  <td className="r num mg-out">{formatBRL(tp.saiu)}</td>
                  <td className={`r num ${tp.saldo < 0 ? "mg-out" : ""}`}><strong>{formatBRL(tp.saldo)}</strong></td>
                  <td className="r num">{pendentes(p)}</td>
                </tr>
              );
            })}
            <tr>
              <td><strong>Casal</strong></td>
              <td className="r num"><strong>{formatBRL(t.entrou)}</strong></td>
              <td className="r num"><strong>{formatBRL(t.saiu)}</strong></td>
              <td className={`r num ${t.saldo < 0 ? "mg-out" : ""}`}><strong>{formatBRL(t.saldo)}</strong></td>
              <td className="r num"><a href="#agenda" style={{ color: "var(--pen)" }}>{pendentes("casal")}</a></td>
            </tr>
          </tbody>
        </table>
      </div>
      )}

      <section className="mg-sheet cs-card" style={{ marginBottom: 24 }}>
        <h2>Onde foi o dinheiro dos dois</h2>
        {lista === null ? <OssoBarras /> : <CategoryBars data={porCategoria(todos)} />}
      </section>

      <div className="mg-group">
        <h2>Todos os lançamentos do mês</h2>
        <ListaLancamentos lista={lista} mostrarPessoa />
      </div>
    </>
  );
}
