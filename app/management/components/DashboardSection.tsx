import { formatBRL, formatDate, todayISO } from "../lib/format";
import { currentMonth, goalPace, goalRatio, monthTime, PACE_LABEL } from "../lib/goals";
import type { CalendarEvent, FinanceEntry, Goal, KanbanCard, Todo } from "../lib/types";

export function DashboardSection({
  todos,
  cards,
  finance,
  events,
  goals,
}: {
  todos: Todo[];
  cards: KanbanCard[];
  finance: FinanceEntry[];
  events: CalendarEvent[];
  goals: Goal[];
}) {
  const today = todayISO();
  const now = new Date();
  const weekday = now.toLocaleDateString("pt-BR", { weekday: "long" });
  const dayMonth = now.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  const pending = todos.filter((t) => !t.done);
  const doing = cards.filter((c) => c.column === "doing");
  const income = finance.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const expense = finance.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
  const upcoming = events
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const time = monthTime(currentMonth());
  const monthGoals = goals.filter((g) => g.month === currentMonth());
  const openGoals = monthGoals.filter((g) => goalRatio(g) < 1);
  const elapsed = time.phase === "current" ? time.elapsed : 0;

  return (
    <>
      <header className="mg-today">
        <span>{weekday}</span>
        <h1>{dayMonth}</h1>
      </header>

      <div className="mg-overview">
        <section className="mg-sheet mg-block" aria-labelledby="ov-saldo">
          <div className="mg-block-head">
            <h2 id="ov-saldo">Saldo</h2>
            <a href="#financeiro">Financeiro</a>
          </div>
          <p className={`mg-big num ${income - expense < 0 ? "mg-out" : ""}`}>{formatBRL(income - expense)}</p>
          <p className="mg-sub num">
            <span className="mg-in">{formatBRL(income)}</span> de entradas,{" "}
            <span className="mg-out">{formatBRL(expense)}</span> de saídas
          </p>
        </section>

        <section className="mg-sheet mg-block" aria-labelledby="ov-agenda">
          <div className="mg-block-head">
            <h2 id="ov-agenda">Próximos compromissos</h2>
            <a href="#calendario">Calendário</a>
          </div>
          {upcoming.length ? (
            <ul className="mg-mini">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <b className="num">{e.date === today ? "Hoje" : formatDate(e.date, { day: "2-digit", month: "2-digit" })}</b>{" "}
                  {e.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mg-sub">Nada agendado. Adicione datas no calendário.</p>
          )}
        </section>

        <section className="mg-sheet mg-block" aria-labelledby="ov-tarefas">
          <div className="mg-block-head">
            <h2 id="ov-tarefas">
              Afazeres pendentes <span className="num">({pending.length})</span>
            </h2>
            <a href="#afazeres">Afazeres</a>
          </div>
          {pending.length ? (
            <ul className="mg-mini">
              {pending.slice(0, 4).map((t) => (
                <li key={t.id}>{t.text}</li>
              ))}
            </ul>
          ) : (
            <p className="mg-sub">Nada pendente.</p>
          )}
          {doing.length > 0 && (
            <p className="mg-sub">
              <a href="#kanban">
                {doing.length} {doing.length === 1 ? "card" : "cards"} em andamento no kanban
              </a>
            </p>
          )}
        </section>

        <section className="mg-sheet mg-block" aria-labelledby="ov-metas">
          <div className="mg-block-head">
            <h2 id="ov-metas">Metas do mês</h2>
            <a href="#metas">Metas</a>
          </div>
          {openGoals.length ? (
            <ul className="mg-mini">
              {openGoals.slice(0, 4).map((g) => {
                const pace = g.kind === "check" ? null : goalPace(g, elapsed);
                return (
                  <li key={g.id}>
                    {g.title}{" "}
                    <span className={`num ${pace === "behind" ? "mg-out" : "mg-sub"}`} style={{ fontSize: 13 }}>
                      · {g.kind === "count" ? `${g.current ?? 0} de ${g.target}` : g.kind === "check" ? "a fazer" : `${Math.round(goalRatio(g) * 100)}%`}
                      {pace && ` · ${PACE_LABEL[pace].toLowerCase()}`}
                    </span>
                    <div className="mg-bar" aria-hidden="true">
                      <i style={{ width: `${Math.round(goalRatio(g) * 100)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mg-sub">{monthGoals.length ? "Todas as metas do mês foram atingidas." : "Nenhuma meta para este mês."}</p>
          )}
        </section>
      </div>
    </>
  );
}
