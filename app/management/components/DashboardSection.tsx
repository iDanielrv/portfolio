import { formatBRL, formatDate, todayISO } from "../lib/format";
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
  const openGoals = goals.filter((g) => g.progress < 100);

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
            <h2 id="ov-metas">Metas em aberto</h2>
            <a href="#metas">Metas</a>
          </div>
          {openGoals.length ? (
            <ul className="mg-mini">
              {openGoals.slice(0, 4).map((g) => (
                <li key={g.id}>
                  {g.title} <span className="num">· {g.progress}%</span>
                  <div className="mg-bar" aria-hidden="true">
                    <i style={{ width: `${g.progress}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mg-sub">{goals.length ? "Todas as metas foram concluídas." : "Nenhuma meta definida."}</p>
          )}
        </section>
      </div>
    </>
  );
}
