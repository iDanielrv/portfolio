"use client";

import { useState } from "react";
import { formatBRL, parseBRL } from "@/app/couple/shared/format";
import { currentMonth, monthLabel } from "@/app/couple/shared/goals";
import { Empty, SectionHead } from "@/app/couple/shared/ui";
import { netWorth, reserveEta, reserveMonthly, reserveSaved, type Reserve, type Store } from "../lib/data";
import type { AcoesCasal } from "../lib/casal";
import { NetWorthLine } from "./charts";

const monthsBetween = (a: string, b: string) => {
  const [ya, ma] = a.split("-").map(Number);
  const [yb, mb] = b.split("-").map(Number);
  return (yb - ya) * 12 + (mb - ma);
};

export function Patrimonio({ s, a }: { s: Store; a: AcoesCasal }) {
  const worth = netWorth(s);
  const series = [...s.history, { month: currentMonth(), value: worth }];
  const invested = s.investments.reduce((t, i) => t + i.invested, 0);
  const current = s.investments.reduce((t, i) => t + i.current, 0);

  const setCurrent = (id: string, value: number) => void a.atualizarInvestimento(id, value);
  const rendeu = (atual: number, aplicado: number) => (aplicado ? (((atual - aplicado) / aplicado) * 100).toFixed(1).replace(".", ",") + "%" : "—");

  return (
    <>
      <SectionHead title="Patrimônio" description="O que vocês já juntaram: reservas e investimentos." />

      <section className="mg-sheet cs-card" style={{ marginBottom: 24 }}>
        <p className="mg-sub" style={{ margin: 0 }}>Patrimônio total</p>
        <p className="cs-big num" style={{ margin: "2px 0 12px" }}>{formatBRL(worth)}</p>
        {series.length > 1 ? (
          <NetWorthLine data={series} />
        ) : (
          <p className="cs-hint" style={{ margin: 0 }}>O gráfico vai se formando mês a mês, a partir do que vocês lançarem aqui.</p>
        )}
      </section>

      <div className="mg-group">
        <h2>Reservas</h2>
        {s.reserves.length > 0 && (
          <div className="cs-reserves">
            {s.reserves.map((r) => <ReserveCard key={r.id} r={r} s={s} a={a} />)}
          </div>
        )}
        <NovaReserva a={a} />
      </div>

      <div className="mg-group">
        <h2>Investimentos</h2>
        {s.investments.length > 0 ? (
        <div className="mg-sheet" style={{ overflowX: "auto" }}>
          <table className="cs-table">
            <thead>
              <tr><th>Onde</th><th>Tipo</th><th className="r">Aplicado</th><th className="r">Valor atual</th><th className="r">Rendeu</th><th /></tr>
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
                  <td className={`r num ${i.current >= i.invested ? "mg-in" : "mg-out"}`}>{rendeu(i.current, i.invested)}</td>
                  <td className="r">
                    <button type="button" className="mg-link" onClick={() => void a.removerInvestimento(i.id)} aria-label={`Remover ${i.name}`}>Remover</button>
                  </td>
                </tr>
              ))}
              <tr>
                <td><strong>Total</strong></td><td />
                <td className="r num"><strong>{formatBRL(invested)}</strong></td>
                <td className="r num"><strong>{formatBRL(current)}</strong></td>
                <td className="r num"><strong>{rendeu(current, invested)}</strong></td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        ) : (
          <div className="mg-sheet"><Empty>Nenhum investimento ainda. Use o formulário abaixo para lançar o primeiro.</Empty></div>
        )}
        <NovoInvestimento a={a} />
        <p className="cs-hint" style={{ marginTop: 8 }}>O valor atual é atualizado à mão: clique no valor, digite o que aparece no banco e saia do campo.</p>
      </div>
    </>
  );
}

function ReserveCard({ r, s, a }: { r: Reserve; s: Store; a: AcoesCasal }) {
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

  const deposit = async () => {
    const v = parseBRL(amount);
    if (v === null) return;
    if (await a.guardar(r, v)) setAmount("");
  };

  return (
    <article className="mg-sheet cs-card">
      <div className="cs-row" style={{ alignItems: "baseline" }}>
        <h2 style={{ marginBottom: 4 }}>{r.name}</h2>
        <button type="button" className="mg-link" onClick={() => void a.removerReserva(r.id)} aria-label={`Apagar a reserva ${r.name}`}>Apagar</button>
      </div>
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
      <form className="mg-form cs-inline" style={{ margin: "12px 0 0" }} onSubmit={(e) => { e.preventDefault(); void deposit(); }}>
        <input className="mg-input num" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="R$ 0,00" inputMode="decimal" aria-label={`Valor para guardar em ${r.name}`} />
        <button type="submit" className="mg-btn mg-btn--quiet">Guardar</button>
      </form>
    </article>
  );
}


function NovaReserva({ a }: { a: AcoesCasal }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [start, setStart] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    const alvo = parseBRL(target);
    const inicial = start.trim() ? parseBRL(start) : 0;
    if (!name.trim()) return setError("Dê um nome para a reserva, por exemplo Reserva de emergência.");
    if (alvo === null) return setError("Digite o alvo, por exemplo 30.000,00.");
    if (inicial === null) return setError("Digite quanto já tem guardado, ou deixe em branco.");
    const ok = await a.criarReserva({ name: name.trim(), target: alvo, start: inicial, deadline: deadline || undefined });
    if (!ok) return;
    setName(""); setTarget(""); setStart(""); setDeadline(""); setError("");
  };

  return (
    <form className="mg-sheet mg-newgoal" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <h2 style={{ margin: "0 0 10px", fontSize: 15 }}>Nova reserva</h2>
      <div className="mg-form" style={{ margin: 0 }}>
        <input className="mg-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome, ex.: Viagem para o Chile" aria-label="Nome da reserva" maxLength={100} />
        <input className="mg-input mg-input--short num" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Alvo R$" inputMode="decimal" aria-label="Alvo" />
        <input className="mg-input mg-input--short num" value={start} onChange={(e) => setStart(e.target.value)} placeholder="Já tem R$" inputMode="decimal" aria-label="Quanto já tem guardado" />
        <label className="cs-field">Prazo (opcional)<input type="month" className="mg-input" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        <button type="submit" className="mg-btn" style={{ alignSelf: "flex-end" }}>Criar reserva</button>
      </div>
      {error && <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>}
    </form>
  );
}

const TIPOS_INVESTIMENTO = ["Renda fixa", "Tesouro", "Renda variável", "Fundos imobiliários", "Previdência", "Cripto", "Outros"];

function NovoInvestimento({ a }: { a: AcoesCasal }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState(TIPOS_INVESTIMENTO[0]);
  const [invested, setInvested] = useState("");
  const [current, setCurrent] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    const aplicado = parseBRL(invested);
    const atual = current.trim() ? parseBRL(current) : undefined;
    if (!name.trim()) return setError("Dê um nome, por exemplo Tesouro Selic.");
    if (aplicado === null) return setError("Digite quanto aplicou, por exemplo 5.000,00.");
    if (atual === null) return setError("Digite o valor atual, ou deixe em branco para usar o aplicado.");
    const ok = await a.criarInvestimento({ name: name.trim(), kind, invested: aplicado, current: atual });
    if (!ok) return;
    setName(""); setInvested(""); setCurrent(""); setError("");
  };

  return (
    <form className="mg-sheet mg-newgoal" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <h2 style={{ margin: "0 0 10px", fontSize: 15 }}>Novo investimento</h2>
      <div className="mg-form" style={{ margin: 0 }}>
        <input className="mg-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Onde, ex.: Tesouro Selic" aria-label="Nome do investimento" maxLength={100} />
        <select className="mg-input mg-input--short" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Tipo">
          {TIPOS_INVESTIMENTO.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className="mg-input mg-input--short num" value={invested} onChange={(e) => setInvested(e.target.value)} placeholder="Aplicou R$" inputMode="decimal" aria-label="Valor aplicado" />
        <input className="mg-input mg-input--short num" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Vale hoje R$" inputMode="decimal" aria-label="Valor atual" />
        <button type="submit" className="mg-btn">Adicionar</button>
      </div>
      {error && <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>}
    </form>
  );
}
