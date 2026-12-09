"use client";

import { useEffect, useState } from "react";
import "./management.css";
import { useLocalStorage } from "./lib/useLocalStorage";
import { todayISO } from "./lib/format";
import { currentMonth, normalizeGoal, repeatsFor, shiftMonth } from "./lib/goals";
import type { Section, Todo, Note, KanbanCard, CalendarEvent, FinanceEntry, Goal } from "./lib/types";
import { NAV, Sidebar } from "./components/Sidebar";
import { DashboardSection } from "./components/DashboardSection";
import { TodoSection } from "./components/TodoSection";
import { NotesSection } from "./components/NotesSection";
import { KanbanSection } from "./components/KanbanSection";
import { CalendarSection } from "./components/CalendarSection";
import { FinanceSection } from "./components/FinanceSection";
import { GoalsSection } from "./components/GoalsSection";

/** A seção vive no endereço (#financeiro): recarregar a página ou voltar no navegador mantém o lugar. */
function useHashSection(): Section {
  const [section, setSection] = useState<Section>("dashboard");
  useEffect(() => {
    const sync = () => {
      const slug = window.location.hash.slice(1);
      setSection(NAV.find((n) => n.slug === slug)?.id ?? "dashboard");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return section;
}

export default function GestaoPage() {
  const section = useHashSection();
  const [companyName, setCompanyName, r1] = useLocalStorage<string>("gestao:company", "Nossa Empresa");
  const [todos, setTodos, r2] = useLocalStorage<Todo[]>("gestao:todos", []);
  const [notes, setNotes, r3] = useLocalStorage<Note[]>("gestao:notes", []);
  const [cards, setCards, r4] = useLocalStorage<KanbanCard[]>("gestao:kanban", []);
  const [events, setEvents, r5] = useLocalStorage<CalendarEvent[]>("gestao:events", []);
  const [finance, setFinance, r6] = useLocalStorage<FinanceEntry[]>("gestao:finance", []);
  const [goals, setGoals, r7] = useLocalStorage<Goal[]>("gestao:goals", []);
  const ready = r1 && r2 && r3 && r4 && r5 && r6 && r7;

  // Metas: dá mês e tipo às antigas e cria as cópias das metas que repetem,
  // mês a mês até o atual (quem ficou meses sem abrir o painel não perde a corrente).
  useEffect(() => {
    if (!r7) return;
    const now = currentMonth();
    const settle = (list: Goal[]) => {
      let next = list.map((g) => normalizeGoal(g, now));
      const months = next.filter((g) => g.repeat).map((g) => g.month!);
      if (months.length) {
        for (let m = shiftMonth(months.sort()[0], 1); m <= now; m = shiftMonth(m, 1)) {
          next = [...next, ...repeatsFor(next, m)];
        }
      }
      return next;
    };
    const settled = settle(goals);
    const changed = settled.length !== goals.length || goals.some((g) => !g.month || !g.kind);
    if (changed) setGoals(settle);
  }, [r7, goals, setGoals]);

  const today = todayISO();
  const counts: Partial<Record<Section, number>> = {
    todos: todos.filter((t) => !t.done).length,
    kanban: cards.filter((c) => c.column === "doing").length,
    calendar: events.filter((e) => e.date >= today).length,
  };

  return (
    <div className="mg">
      <Sidebar
        active={section}
        counts={counts}
        companyName={companyName}
        onCompanyNameChange={setCompanyName}
      />
      <main className="mg-main">
        {/* até ler o localStorage, nada aparece: evita piscar zeros antes dos dados reais */}
        {ready && (
          <div className="mg-page">
            {section === "dashboard" && (
              <DashboardSection todos={todos} cards={cards} finance={finance} events={events} goals={goals} />
            )}
            {section === "todos" && <TodoSection todos={todos} setTodos={setTodos} />}
            {section === "notes" && <NotesSection notes={notes} setNotes={setNotes} />}
            {section === "kanban" && <KanbanSection cards={cards} setCards={setCards} />}
            {section === "calendar" && <CalendarSection events={events} setEvents={setEvents} />}
            {section === "finance" && <FinanceSection entries={finance} setEntries={setFinance} />}
            {section === "goals" && <GoalsSection goals={goals} setGoals={setGoals} />}
          </div>
        )}
      </main>
    </div>
  );
}
