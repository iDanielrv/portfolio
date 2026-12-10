"use client";

import { formatBRL, formatDate, todayISO } from "@/app/management/lib/format";
import { currentMonth, shiftMonth } from "@/app/management/lib/goals";
import { useTarefas } from "../lib/tarefas";
import { byCategory, goalPace, monthTotals, netWorth, PACE_TEXT, split, type Store } from "../lib/data";

export function Inicio({ s }: { s: Store }) {
  const { tarefas } = useTarefas("casal");
  const month = currentMonth();
  const today = todayISO();
  const now = new Date();
  const t = monthTotals(s.entries, month);
  const sp = split(s, month);
  const worth = netWorth(s);
  const lastWorth = s.history.find((h) => h.month === shiftMonth(month, -1))?.value;
  const top = byCategory(s.entries, month).slice(0, 3);
  const goals = s.goals.filter((g) => g.scope === "month" && g.period === month);
  const soon = [
    ...s.events.map((e) => ({ id: e.id, date: e.date, text: e.title })),
    ...(tarefas ?? []).filter((x) => x.data && !x.feita).map((x) => ({ id: x.id, date: x.data!, text: x.texto })),
  ]
    .filter((x) => x.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <>
      <header className="mg-today">
        <span>{now.toLocaleDateString("pt-BR", { weekday: "long" })}</span>
        <h1>{now.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</h1>
      </header>

      <div className="mg-sheet cs-stats">
        <div><span>Entrou</span><strong className="num">{formatBRL(t.income)}</strong></div>
        <div><span>Gastou</span><strong className="num">{formatBRL(t.spent)}</strong></div>
        <div><span>Guardou</span><strong className="num">{formatBRL(t.saved)}</strong></div>
        <div><span>Sobrou</span><strong className={`num ${t.free < 0 ? "mg-out" : ""}`}>{formatBRL(t.free)}</strong></div>
      </div>
      <p className="cs-hint num">
        {t.toReceive > 0 ? <>Ainda {t.toReceive === 1 ? "falta" : "faltam"} receber <b>{formatBRL(t.toReceive)}</b> este mês. </> : null}
        <a href="#dinheiro" style={{ color: "var(--pen)" }}>Ver o dinheiro do mês</a>
      </p>

      <div className="mg-overview">
        <section className="mg-sheet mg-block">
          <div className="mg-block-head"><h2>Acerto do casal</h2><a href="#divisao">Divisão</a></div>
          {sp.amount > 0.01 ? (
            <>
              <p className="mg-big num" style={{ fontSize: 24 }}>{formatBRL(sp.amount)}</p>
              <p className="mg-sub">{s.names[sp.debtor]} deve a {s.names[sp.creditor]}, pelas contas do casal deste mês.</p>
            </>
          ) : (
            <p className="mg-sub">Tudo acertado entre vocês.</p>
          )}
        </section>

        <section className="mg-sheet mg-block">
          <div className="mg-block-head"><h2>Patrimônio</h2><a href="#patrimonio">Patrimônio</a></div>
          <p className="mg-big num" style={{ fontSize: 24 }}>{formatBRL(worth)}</p>
          {lastWorth !== undefined && (
            <p className="mg-sub num">
              {worth >= lastWorth ? "+" : "−"} {formatBRL(Math.abs(worth - lastWorth))} desde o fim do mês passado
            </p>
          )}
        </section>

        <section className="mg-sheet mg-block">
          <div className="mg-block-head"><h2>Metas do mês</h2><a href="#metas">Metas</a></div>
          <ul className="mg-mini">
            {goals.map((g) => {
              const { ratio, pace } = goalPace(g, s.entries);
              const bad = pace === "behind" || pace === "over";
              return (
                <li key={g.id}>
                  {g.title}{" "}
                  {pace && <span className={bad ? "mg-out" : "mg-sub"} style={{ fontSize: 13 }}>· {PACE_TEXT[pace].toLowerCase()}</span>}
                  <div className="mg-bar" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, ratio * 100)}%`, background: bad ? "var(--out)" : undefined }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mg-sheet mg-block">
          <div className="mg-block-head"><h2>Próximos dias</h2><a href="#agenda">Agenda</a></div>
          {soon.length ? (
            <ul className="mg-mini">
              {soon.map((x) => (
                <li key={x.id}>
                  <b className="num">{x.date === today ? "Hoje" : formatDate(x.date, { day: "2-digit", month: "2-digit" })}</b> {x.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mg-sub">Nada marcado.</p>
          )}
        </section>

        <section className="mg-sheet mg-block" style={{ gridColumn: "1 / -1" }}>
          <div className="mg-block-head"><h2>Onde mais gastaram este mês</h2><a href="#dinheiro">Dinheiro</a></div>
          <ul className="mg-mini">
            {top.map((c) => (
              <li key={c.label} className="cs-row" style={{ display: "flex" }}>
                <span>{c.label}</span>
                <b className="num">{formatBRL(c.value)}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
