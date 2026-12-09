"use client";

import { formatBRL, formatDate } from "@/app/management/lib/format";
import { currentMonth } from "@/app/management/lib/goals";
import { Empty, SectionHead } from "@/app/management/components/ui";
import { split, type Store } from "../lib/data";
import type { Update } from "../lib/store";

export function Divisao({ s, update }: { s: Store; update: Update }) {
  const sp = split(s, currentMonth());
  const pctA = Math.round(sp.shareA * 100);
  const settle = () =>
    update((st) => ({ ...st, entries: st.entries.map((e) => (e.kind === "expense" && e.shared ? { ...e, settled: true } : e)) }));

  return (
    <>
      <SectionHead title="Divisão de contas" description="As despesas do casal, quem pagou e quanto um deve ao outro." />

      <div className="cs-tabs" role="group" aria-label="Regra da divisão">
        <button type="button" aria-pressed={s.rule === "half"} onClick={() => update((st) => ({ ...st, rule: "half" }))}>Meio a meio</button>
        <button type="button" aria-pressed={s.rule === "income"} onClick={() => update((st) => ({ ...st, rule: "income" }))}>Proporcional à renda</button>
      </div>

      <section className="mg-sheet cs-verdict">
        {sp.amount > 0.01 ? (
          <>
            <p>Para ficarem quites</p>
            <strong className="num">{s.names[sp.debtor]} deve {formatBRL(sp.amount)} a {s.names[sp.creditor]}</strong>
            <button type="button" className="mg-btn" onClick={settle}>Marcar como acertado</button>
          </>
        ) : (
          <>
            <p>Para ficarem quites</p>
            <strong>Tudo acertado</strong>
            <p>Novas contas do casal aparecem aqui quando forem lançadas no Dinheiro.</p>
          </>
        )}
      </section>

      <div className="mg-sheet cs-stats" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div><span>Contas do casal em aberto</span><strong className="num">{formatBRL(sp.total)}</strong></div>
        <div>
          <span>{s.names.a} pagou · parte dele ({pctA}%)</span>
          <strong className="num">{formatBRL(sp.paid.a)} <small className="cs-who">de {formatBRL(sp.total * sp.shareA)}</small></strong>
        </div>
        <div>
          <span>{s.names.b} pagou · parte dela ({100 - pctA}%)</span>
          <strong className="num">{formatBRL(sp.paid.b)} <small className="cs-who">de {formatBRL(sp.total * (1 - sp.shareA))}</small></strong>
        </div>
      </div>
      <p className="cs-hint">
        {s.rule === "half"
          ? "Meio a meio: cada um fica com metade das contas do casal."
          : "Proporcional à renda: quem recebeu mais no mês fica com uma parte maior das contas."}
      </p>

      <div className="mg-group">
        <h2>Contas em aberto</h2>
        <div className="mg-sheet">
          {sp.open.length ? (
            <ul className="mg-list">
              {[...sp.open].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                <li key={e.id}>
                  <div className="mg-date num"><b>{formatDate(e.date, { day: "2-digit", month: "2-digit" })}</b>{e.category}</div>
                  <span className="mg-grow">{e.desc}<div className="cs-who">pago por {s.names[e.who]}</div></span>
                  <span className="mg-amount num">{formatBRL(e.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nenhuma conta do casal em aberto.</Empty>
          )}
        </div>
      </div>
    </>
  );
}
