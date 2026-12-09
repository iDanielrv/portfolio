"use client";

import { useState } from "react";
import { formatBRL, parseBRL } from "@/app/management/lib/format";
import { currentMonth, monthLabel, shiftMonth } from "@/app/management/lib/goals";
import { Empty, RemoveButton, SectionHead } from "@/app/management/components/ui";
import { CATEGORIES, elapsed, goalPace, goalValue, PACE_TEXT, type CasaGoal, type GoalMetric, type Store } from "../lib/data";
import { uid, type Update } from "../lib/store";

const METRICS: { id: GoalMetric; label: string; hint: string }[] = [
  { id: "saved", label: "Guardar dinheiro", hint: "lê os depósitos nas reservas" },
  { id: "income", label: "Receber", hint: "lê as entradas recebidas" },
  { id: "spend-cap", label: "Limite de gasto", hint: "lê os gastos da categoria" },
  { id: "count", label: "Com número", hint: "vocês somam com +1" },
  { id: "check", label: "Sim ou não", hint: "marca quando fizer" },
];
const isMoney = (m: GoalMetric) => m === "saved" || m === "income" || m === "spend-cap";

export function Metas({ s, update }: { s: Store; update: Update }) {
  const [scope, setScope] = useState<"month" | "year">("month");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentMonth().slice(0, 4));
  const period = scope === "month" ? month : year;
  const list = s.goals.filter((g) => g.scope === scope && g.period === period);
  const reached = list.filter((g) => {
    const p = goalPace(g, s.entries).pace;
    return p === "reached" || (g.metric === "spend-cap" && p !== "over" && elapsed(g) >= 1);
  }).length;
  const isPast = elapsed({ scope, period } as CasaGoal) >= 1 && period !== (scope === "month" ? currentMonth() : currentMonth().slice(0, 4));

  const patch = (id: string, p: Partial<CasaGoal>) => update((st) => ({ ...st, goals: st.goals.map((g) => (g.id === id ? { ...g, ...p } : g)) }));
  const remove = (id: string) => update((st) => ({ ...st, goals: st.goals.filter((g) => g.id !== id) }));
  const step = (d: number) => (scope === "month" ? setMonth(shiftMonth(month, d)) : setYear(String(Number(year) + d)));

  return (
    <>
      <SectionHead title="Metas" description="O que vocês querem alcançar no mês e no ano. As de dinheiro se preenchem sozinhas." />

      <div className="cs-tabs" role="group" aria-label="Prazo">
        <button type="button" aria-pressed={scope === "month"} onClick={() => setScope("month")}>Do mês</button>
        <button type="button" aria-pressed={scope === "year"} onClick={() => setScope("year")}>Do ano</button>
      </div>

      <div className="mg-month">
        <button type="button" className="mg-month-btn" onClick={() => step(-1)} aria-label="Período anterior">‹</button>
        <div className="mg-month-label">
          <h2>{scope === "month" ? monthLabel(month) : year}</h2>
          {list.length > 0 && <p className="num">{reached} de {list.length} atingidas</p>}
        </div>
        <button type="button" className="mg-month-btn" onClick={() => step(1)} aria-label="Próximo período">›</button>
      </div>

      {!isPast && <NewGoal scope={scope} period={period} update={update} />}

      {list.length ? (
        <div style={{ display: "grid", gap: 12 }}>
          {list.map((g) => <GoalCard key={g.id} g={g} s={s} onPatch={(p) => patch(g.id, p)} onRemove={() => remove(g.id)} />)}
        </div>
      ) : (
        <div className="mg-sheet"><Empty>Nenhuma meta para {scope === "month" ? "este mês" : "este ano"}.</Empty></div>
      )}
    </>
  );
}

function GoalCard({ g, s, onPatch, onRemove }: { g: CasaGoal; s: Store; onPatch: (p: Partial<CasaGoal>) => void; onRemove: () => void }) {
  const value = goalValue(g, s.entries);
  const { ratio, pace } = goalPace(g, s.entries);
  const t = elapsed(g);
  const bad = pace === "behind" || pace === "over";
  const tone = pace === "reached" || pace === "within" ? "is-reached" : bad ? "is-behind" : "";
  const fmt = (v: number) => (isMoney(g.metric) ? formatBRL(v) : String(v));
  const statusText = pace ? (g.metric === "spend-cap" && pace === "behind" ? "Gastando rápido" : PACE_TEXT[pace]) : t === 0 ? "Ainda não começou" : "A fazer";

  return (
    <article className={`mg-sheet mg-goal ${tone}`}>
      <div className="mg-goal-top">
        <strong>
          {g.title}
          <span className="mg-tag">{METRICS.find((m) => m.id === g.metric)!.label.toLowerCase()}{g.category ? ` · ${g.category}` : ""}</span>
        </strong>
        <span className="mg-status">{statusText}</span>
        <RemoveButton what={g.title} onClick={onRemove} />
      </div>

      {g.metric === "check" ? (
        <label className="mg-check">
          <input type="checkbox" checked={!!g.done} onChange={(e) => onPatch({ done: e.target.checked })} />
          <span>{g.done ? "Feito" : "Marcar como feito"}</span>
        </label>
      ) : (
        <>
          <div className="mg-goal-row">
            <p className="mg-goal-count num">
              <b>{fmt(value)}</b> {g.metric === "spend-cap" ? "gastos de" : "de"} {fmt(g.target)}
            </p>
            {g.metric === "count" && (
              <div className="mg-stepper">
                <button type="button" className="mg-btn mg-btn--quiet" disabled={value <= 0} onClick={() => onPatch({ current: Math.max(0, value - 1) })} aria-label={`Diminuir ${g.title}`}>−1</button>
                <button type="button" className="mg-btn" onClick={() => onPatch({ current: value + 1 })} aria-label={`Somar 1 em ${g.title}`}>+1</button>
              </div>
            )}
          </div>
          <div className="mg-track" aria-hidden="true">
            <i style={{ width: `${Math.min(100, ratio * 100)}%`, background: bad ? "var(--out)" : undefined }} />
          </div>
          {t > 0 && t < 1 && (
            <div className="mg-pace" aria-hidden="true">
              <span style={{ left: `${Math.round(t * 100)}%` }}>hoje</span>
            </div>
          )}
          {isMoney(g.metric) && t > 0 && t < 1 && (
            <p className="mg-sub num" style={{ margin: 0 }}>
              {g.metric === "spend-cap"
                ? value <= g.target ? `Ainda podem gastar ${formatBRL(g.target - value)}.` : `Passou ${formatBRL(value - g.target)} do limite.`
                : value < g.target ? `Faltam ${formatBRL(g.target - value)}.` : "Meta atingida."}
            </p>
          )}
        </>
      )}
    </article>
  );
}

function NewGoal({ scope, period, update }: { scope: "month" | "year"; period: string; update: Update }) {
  const [title, setTitle] = useState("");
  const [metric, setMetric] = useState<GoalMetric>("saved");
  const [target, setTarget] = useState("");
  const [category, setCategory] = useState("Lazer");
  const [error, setError] = useState("");

  const submit = () => {
    if (!title.trim()) return setError("Dê um nome para a meta.");
    let t = 1;
    if (metric !== "check") {
      const v = isMoney(metric) ? parseBRL(target) : Number(target);
      if (!v || v <= 0) return setError(isMoney(metric) ? "Digite o valor da meta, por exemplo 1.000,00." : "Digite o alvo, por exemplo 2.");
      t = v;
    }
    const g: CasaGoal = { id: uid(), title: title.trim(), scope, period, metric, target: t, category: metric === "spend-cap" ? category : undefined, current: metric === "count" ? 0 : undefined, done: metric === "check" ? false : undefined };
    update((st) => ({ ...st, goals: [...st.goals, g] }));
    setTitle("");
    setTarget("");
    setError("");
  };

  return (
    <form className="mg-sheet mg-newgoal" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="mg-form" style={{ margin: 0 }}>
        <input className="mg-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nome da meta" aria-label="Nome da meta" />
        <select className="mg-input mg-input--short" value={metric} onChange={(e) => setMetric(e.target.value as GoalMetric)} aria-label="Tipo de meta">
          {METRICS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        {metric === "spend-cap" && (
          <select className="mg-input mg-input--short" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        {metric !== "check" && (
          <input className="mg-input mg-input--short num" value={target} onChange={(e) => setTarget(e.target.value)} placeholder={isMoney(metric) ? "R$ 0,00" : "Alvo"} inputMode="decimal" aria-label="Alvo" />
        )}
        <button type="submit" className="mg-btn">Adicionar meta</button>
      </div>
      <p className="mg-sub" style={{ margin: "8px 0 0" }}>{METRICS.find((m) => m.id === metric)!.hint}.</p>
      {error && <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>}
    </form>
  );
}
