"use client";

import { useState } from "react";
import { formatDate, todayISO } from "@/app/management/lib/format";
import { AddForm, Empty, RemoveButton, SectionHead } from "@/app/management/components/ui";
import type { Store } from "../lib/data";
import { uid, type Update } from "../lib/store";

export function Agenda({ s, update }: { s: Store; update: Update }) {
  const today = todayISO();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [task, setTask] = useState("");
  const [taskDate, setTaskDate] = useState("");

  // compromissos e tarefas com data aparecem juntos, em ordem de data
  const timeline = [
    ...s.events.map((e) => ({ id: e.id, date: e.date, text: e.title, kind: "event" as const })),
    ...s.tasks.filter((t) => t.date && !t.done).map((t) => ({ id: t.id, date: t.date!, text: t.text, kind: "task" as const })),
  ]
    .filter((x) => x.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const pending = s.tasks.filter((t) => !t.done);
  const done = s.tasks.filter((t) => t.done);

  return (
    <>
      <SectionHead title="Agenda e tarefas" description="Os compromissos e o que precisa ser feito, num lugar só." />

      <div className="cs-two">
        <section>
          <div className="mg-group">
            <h2>Próximos</h2>
            <AddForm label="Marcar" onSubmit={() => {
              if (!title.trim() || !date) return;
              update((st) => ({ ...st, events: [...st.events, { id: uid(), title: title.trim(), date }] }));
              setTitle("");
            }}>
              <input className="mg-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Compromisso…" aria-label="Compromisso" />
              <input type="date" className="mg-input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" />
            </AddForm>
            <div className="mg-sheet">
              {timeline.length ? (
                <ul className="mg-list">
                  {timeline.map((x) => (
                    <li key={x.id}>
                      <div className="mg-date num">
                        <b>{x.date === today ? "Hoje" : formatDate(x.date, { day: "2-digit", month: "2-digit" })}</b>
                        {formatDate(x.date, { weekday: "short" })}
                      </div>
                      <span className="mg-grow">{x.text}</span>
                      <span className="cs-badge">{x.kind === "task" ? "tarefa" : "compromisso"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>Nada marcado.</Empty>
              )}
            </div>
          </div>
        </section>

        <section>
          <div className="mg-group">
            <h2>Tarefas ({pending.length})</h2>
            <AddForm label="Adicionar" onSubmit={() => {
              if (!task.trim()) return;
              update((st) => ({ ...st, tasks: [{ id: uid(), text: task.trim(), done: false, date: taskDate || undefined }, ...st.tasks] }));
              setTask("");
              setTaskDate("");
            }}>
              <input className="mg-input" value={task} onChange={(e) => setTask(e.target.value)} placeholder="O que precisa ser feito?" aria-label="Nova tarefa" />
              <input type="date" className="mg-input" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} aria-label="Data (opcional)" title="Data (opcional)" />
            </AddForm>
            <div className="mg-sheet">
              {s.tasks.length ? (
                <ul className="mg-list">
                  {[...pending, ...done].map((t) => (
                    <li key={t.id}>
                      <label className={`mg-check ${t.done ? "is-done" : ""}`}>
                        <input type="checkbox" checked={t.done} onChange={() => update((st) => ({ ...st, tasks: st.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} />
                        <span>
                          {t.text}
                          {t.date && <span className="cs-who"> · até {formatDate(t.date, { day: "2-digit", month: "2-digit" })}</span>}
                        </span>
                      </label>
                      <RemoveButton what={t.text} onClick={() => update((st) => ({ ...st, tasks: st.tasks.filter((x) => x.id !== t.id) }))} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>Nenhuma tarefa.</Empty>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
