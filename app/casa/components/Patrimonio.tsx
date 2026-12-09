"use client";

import { useState } from "react";
import { formatBRL, parseBRL, todayISO } from "@/app/management/lib/format";
import { currentMonth, monthLabel } from "@/app/management/lib/goals";
import { SectionHead } from "@/app/management/components/ui";
import { netWorth, reserveEta, reserveMonthly, reserveSaved, type Reserve, type Store } from "../lib/data";
import { uid, type Update } from "../lib/store";
import { NetWorthLine } from "./charts";

const monthsBetween = (a: string, b: string) => {
  const [ya, ma] = a.split("-").map(Number);
  const [yb, mb] = b.split("-").map(Number);
  return (yb - ya) * 12 + (mb - ma);
};

export function Patrimonio({ s, update }: { s: Store; update: Update }) {
  const worth = netWorth(s);
  const series = [...s.history, { month: currentMonth(), value: worth }];
  const invested = s.investments.reduce((t, i) => t + i.invested, 0);
  const current = s.investments.reduce((t, i) => t + i.current, 0);

  const setCurrent = (id: string, value: number) =>
    update((st) => ({ ...st, investments: st.investments.map((i) => (i.id === id ? { ...i, current: value, updated: todayISO() } : i)) }));

  return (
    <>
      <SectionHead title="Patrimônio" description="O que vocês já juntaram: reservas e investimentos." />

      <section className="mg-sheet cs-card" style={{ marginBottom: 24 }}>
        <p className="mg-sub" style={{ margin: 0 }}>Patrimônio total</p>
        <p className="cs-big num" style={{ margin: "2px 0 12px" }}>{formatBRL(worth)}</p>
        <NetWorthLine data={series} />
      </section>

      <div className="mg-group">
        <h2>Reservas</h2>
        <div className="cs-reserves">
          {s.reserves.map((r) => <ReserveCard key={r.id} r={r} s={s} update={update} />)}
        </div>
      </div>

      <div className="mg-group">
        <h2>Investimentos</h2>
        <div className="mg-sheet" style={{ overflowX: "auto" }}>
          <table className="cs-table">
            <thead>
              <tr><th>Onde</th><th>Tipo</th><th className="r">Aplicado</th><th className="r">Valor atual</th><th className="r">Rendeu</th></tr>
            </thead>
            <tbody>
              {s.investments.map((i) => (
                <tr key={i.id}>
                  <td><strong>{i.name}</strong></td>
                  <td>{i.kind}</td>
                  <td className="r num">{formatBRL(i.invested)}</td>
                  <td className="r">
                    <input
                      className="num"
                      defaultValue={i.current.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      aria-label={`Valor atual de ${i.name}`}
                      onBlur={(e) => { const v = parseBRL(e.target.value); if (v !== null) setCurrent(i.id, v); }}
                    />
                  </td>
                  <td className={`r num ${i.current >= i.invested ? "mg-in" : "mg-out"}`}>
                    {(((i.current - i.invested) / i.invested) * 100).toFixed(1).replace(".", ",")}%
                  </td>
                </tr>
              ))}
              <tr>
                <td><strong>Total</strong></td><td />
                <td className="r num"><strong>{formatBRL(invested)}</strong></td>
                <td className="r num"><strong>{formatBRL(current)}</strong></td>
                <td className="r num"><strong>{(((current - invested) / invested) * 100).toFixed(1).replace(".", ",")}%</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="cs-hint" style={{ marginTop: 8 }}>O valor atual é atualizado à mão: clique no valor, digite o que aparece no banco e saia do campo.</p>
      </div>
    </>
  );
}

function ReserveCard({ r, s, update }: { r: Reserve; s: Store; update: Update }) {
  const [amount, setAmount] = useState("");
  const saved = reserveSaved(r, s.entries);
  const left = Math.max(0, r.target - saved);
  const monthly = reserveMonthly(r, s.entries);
  const eta = reserveEta(r, s.entries);
  const pct = Math.min(100, (saved / r.target) * 100);
  // com prazo: quanto por mês para chegar a tempo
  const monthsToDeadline = r.deadline ? Math.max(1, monthsBetween(currentMonth(), r.deadline)) : null;
  const needed = monthsToDeadline ? left / monthsToDeadline : null;
  const late = !!(r.deadline && eta && eta > r.deadline);

  const deposit = () => {
    const v = parseBRL(amount);
    if (v === null) return;
    update((st) => ({
      ...st,
      entries: [{ id: uid(), kind: "saving", desc: `Depósito: ${r.name}`, amount: v, date: todayISO(), category: "Reservas", who: "a", status: "ok", reserveId: r.id }, ...st.entries],
    }));
    setAmount("");
  };

  return (
    <article className="mg-sheet cs-card">
      <h2 style={{ marginBottom: 4 }}>{r.name}</h2>
      <p className="num" style={{ margin: 0 }}><b style={{ fontSize: 22 }}>{formatBRL(saved)}</b></p>
      <p className="mg-sub num" style={{ margin: 0 }}>de {formatBRL(r.target)}</p>
      <div className="mg-track" style={{ margin: "10px 0" }} aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <p className="mg-sub num" style={{ margin: 0 }}>
        {left > 0 ? <>Faltam <b>{formatBRL(left)}</b>. </> : <>Alvo atingido. </>}
        {left > 0 && (monthly > 0
          ? <>Guardando {formatBRL(monthly)} por mês, chegam em {monthLabel(eta!)}.</>
          : <>Nada guardado nos últimos 3 meses.</>)}
      </p>
      {r.deadline && left > 0 && (
        <p className={`num ${late ? "mg-out" : "mg-sub"}`} style={{ margin: "6px 0 0", fontSize: 13 }}>
          Prazo: {monthLabel(r.deadline)}. {late ? `Para chegar a tempo, guardem ${formatBRL(needed!)} por mês.` : "No ritmo para o prazo."}
        </p>
      )}
      <form className="mg-form cs-inline" style={{ margin: "12px 0 0" }} onSubmit={(e) => { e.preventDefault(); deposit(); }}>
        <input className="mg-input num" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="R$ 0,00" inputMode="decimal" aria-label={`Valor para guardar em ${r.name}`} />
        <button type="submit" className="mg-btn mg-btn--quiet">Guardar</button>
      </form>
    </article>
  );
}

