"use client";

import { useState } from "react";
import {
  currentMonth,
  goalPace,
  goalRatio,
  isReached,
  monthLabel,
  monthTime,
  PACE_LABEL,
  shiftMonth,
  type Pace,
} from "../lib/goals";
import type { Goal, GoalKind, Setter } from "../lib/types";
import { Empty, RemoveButton, SectionHead } from "./ui";

export function GoalsSection({ goals, setGoals }: { goals: Goal[]; setGoals: Setter<Goal[]> }) {
  const [month, setMonth] = useState(currentMonth);
  const time = monthTime(month);
  const list = goals.filter((g) => g.month === month);
  const reached = list.filter(isReached).length;

  const patch = (id: string, p: Partial<Goal>) =>
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...p } : g)));
  const remove = (id: string) => setGoals((prev) => prev.filter((g) => g.id !== id));

  const summary =
    list.length === 0
      ? ""
      : time.phase === "past"
        ? `${reached} de ${list.length} ${list.length === 1 ? "meta atingida" : "metas atingidas"}`
        : `${reached} de ${list.length} atingidas` +
          (time.phase === "current" ? ` · ${daysLeftText(time.daysLeft)}` : "");

  return (
    <>
      <SectionHead title="Metas do mês" description="Objetivos que vocês estão perseguindo, mês a mês." />

      <div className="mg-month">
        <button type="button" className="mg-month-btn" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Mês anterior">
          ‹
        </button>
        <div className="mg-month-label">
          <h2>{monthLabel(month)}</h2>
          {summary && <p className="num">{summary}</p>}
        </div>
        <button type="button" className="mg-month-btn" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Próximo mês">
          ›
        </button>
        {month !== currentMonth() && (
          <button type="button" className="mg-link mg-link--move" onClick={() => setMonth(currentMonth())}>
            Voltar para o mês atual
          </button>
        )}
      </div>

      {time.phase === "past" ? (
        <p className="mg-note">Mês encerrado: as metas ficam aqui como registro.</p>
      ) : (
        <NewGoal
          onAdd={(g) => setGoals((prev) => [...prev, { ...g, id: crypto.randomUUID(), month }])}
        />
      )}

      {list.length ? (
        <div style={{ display: "grid", gap: 12 }}>
          {list.map((g) => (
            <GoalCard
              key={g.id}
              goal={g}
              time={time}
              onPatch={(p) => patch(g.id, p)}
              onRemove={() => remove(g.id)}
            />
          ))}
        </div>
      ) : (
        <div className="mg-sheet">
          <Empty>
            {time.phase === "past"
              ? "Nenhuma meta registrada neste mês."
              : "Nenhuma meta para este mês. Comece por uma que dê para medir, como “Fechar 2 clientes”."}
          </Empty>
        </div>
      )}
    </>
  );
}

function daysLeftText(n: number) {
  if (n === 0) return "último dia do mês";
  return n === 1 ? "falta 1 dia" : `faltam ${n} dias`;
}

function NewGoal({ onAdd }: { onAdd: (g: Omit<Goal, "id" | "month">) => void }) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Extract<GoalKind, "count" | "check">>("count");
  const [target, setTarget] = useState("");
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState("");

  const submit = () => {
    const t = title.trim();
    if (!t) return setError("Dê um nome para a meta.");
    if (kind === "count") {
      const n = Number(target);
      if (!Number.isInteger(n) || n < 1) return setError("Digite o alvo como um número inteiro, por exemplo 2.");
      onAdd({ title: t, kind, target: n, current: 0, repeat });
    } else {
      onAdd({ title: t, kind, done: false, repeat });
    }
    setTitle("");
    setTarget("");
    setError("");
  };

  return (
    <form
      className="mg-sheet mg-newgoal"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="mg-form" style={{ margin: 0 }}>
        <input
          className="mg-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={kind === "count" ? "Ex.: Fechar novos clientes" : "Ex.: Publicar o portfólio"}
          aria-label="Nome da meta"
        />
        <select
          className="mg-input mg-input--short"
          value={kind}
          onChange={(e) => setKind(e.target.value as "count" | "check")}
          aria-label="Tipo de meta"
        >
          <option value="count">Com número</option>
          <option value="check">Sim ou não</option>
        </select>
        {kind === "count" && (
          <input
            className="mg-input mg-input--tiny num"
            value={target}
            onChange={(e) => setTarget(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder="Alvo"
            aria-label="Alvo numérico"
          />
        )}
        <button type="submit" className="mg-btn">
          Adicionar meta
        </button>
      </div>
      <label className="mg-repeat">
        <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
        Repetir todo mês
      </label>
      {error && (
        <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>
          {error}
        </p>
      )}
    </form>
  );
}

function GoalCard({
  goal: g,
  time,
  onPatch,
  onRemove,
}: {
  goal: Goal;
  time: ReturnType<typeof monthTime>;
  onPatch: (p: Partial<Goal>) => void;
  onRemove: () => void;
}) {
  const ratio = goalRatio(g);
  const pct = Math.round(ratio * 100);
  const locked = time.phase === "past";
  // ritmo só faz sentido no mês corrente e em metas que avançam aos poucos
  const pace: Pace | null =
    time.phase === "current" && g.kind !== "check" ? goalPace(g, time.elapsed) : null;
  const status =
    pace !== null
      ? PACE_LABEL[pace]
      : ratio >= 1
        ? "Atingida"
        : time.phase === "past"
          ? "Não atingida"
          : time.phase === "future"
            ? "Ainda não começou"
            : "A fazer";
  const tone = ratio >= 1 ? "is-reached" : pace === "behind" || time.phase === "past" ? "is-behind" : "";

  return (
    <article className={`mg-sheet mg-goal ${tone}`}>
      <div className="mg-goal-top">
        <strong>
          {g.title}
          {g.repeat && <span className="mg-tag">repete todo mês</span>}
        </strong>
        <span className="mg-status">{status}</span>
        <RemoveButton what={g.title} onClick={onRemove} />
      </div>

      {g.kind === "check" ? (
        <label className="mg-check">
          <input type="checkbox" checked={!!g.done} disabled={locked} onChange={(e) => onPatch({ done: e.target.checked })} />
          <span>{g.done ? "Feito" : "Marcar como feito"}</span>
        </label>
      ) : (
        <>
          <div className="mg-goal-row">
            {g.kind === "count" ? (
              <p className="mg-goal-count num">
                <b>{g.current ?? 0}</b> de {g.target}
              </p>
            ) : (
              <p className="mg-goal-count num">
                <b>{pct}%</b>
              </p>
            )}
            {!locked && g.kind === "count" && (
              <div className="mg-stepper">
                <button
                  type="button"
                  className="mg-btn mg-btn--quiet"
                  disabled={(g.current ?? 0) <= 0}
                  onClick={() => onPatch({ current: Math.max(0, (g.current ?? 0) - 1) })}
                  aria-label={`Diminuir ${g.title}`}
                >
                  −1
                </button>
                <button
                  type="button"
                  className="mg-btn"
                  onClick={() => onPatch({ current: (g.current ?? 0) + 1 })}
                  aria-label={`Somar 1 em ${g.title}`}
                >
                  +1
                </button>
              </div>
            )}
          </div>

          {g.kind === "percent" && !locked ? (
            <input
              type="range"
              className="mg-range"
              min={0}
              max={100}
              step={5}
              value={g.progress ?? 0}
              onChange={(e) => onPatch({ progress: Number(e.target.value) })}
              aria-label={`Progresso de ${g.title}`}
              style={{ "--p": `${pct}%` } as React.CSSProperties}
            />
          ) : (
            <div className="mg-track" aria-hidden="true">
              <i style={{ width: `${pct}%` }} />
            </div>
          )}

          {time.phase === "current" && ratio < 1 && (
            <div className="mg-pace" aria-hidden="true">
              {/* marca de onde a meta deveria estar hoje, se o ritmo fosse constante */}
              <span style={{ left: `${Math.round(time.elapsed * 100)}%` }}>hoje</span>
            </div>
          )}
        </>
      )}
    </article>
  );
}
