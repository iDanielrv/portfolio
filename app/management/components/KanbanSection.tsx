"use client";

import { useState } from "react";
import type { KanbanCard, KanbanColumn, Setter } from "../lib/types";
import { AddForm, RemoveButton, SectionHead } from "./ui";

const COLUMNS: { id: KanbanColumn; label: string }[] = [
  { id: "todo", label: "A fazer" },
  { id: "doing", label: "Fazendo" },
  { id: "done", label: "Feito" },
];

export function KanbanSection({ cards, setCards }: { cards: KanbanCard[]; setCards: Setter<KanbanCard[]> }) {
  const [text, setText] = useState("");

  const add = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCards((prev) => [...prev, { id: crypto.randomUUID(), text: trimmed, column: "todo" }]);
    setText("");
  };

  const move = (id: string, to: KanbanColumn) =>
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, column: to } : c)));
  const remove = (id: string) => setCards((prev) => prev.filter((c) => c.id !== id));

  return (
    <>
      <SectionHead title="Kanban" description="O andamento dos trabalhos, de “a fazer” a “feito”." />

      <AddForm onSubmit={add} label="Adicionar card">
        <input
          className="mg-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Novo card…"
          aria-label="Novo card"
        />
      </AddForm>

      <div className="mg-board">
        {COLUMNS.map((col, i) => {
          const inCol = cards.filter((c) => c.column === col.id);
          const prev = COLUMNS[i - 1];
          const next = COLUMNS[i + 1];
          return (
            <section key={col.id} className="mg-col" aria-labelledby={`col-${col.id}`}>
              <h2 id={`col-${col.id}`}>
                {col.label} <span className="num">({inCol.length})</span>
              </h2>
              {inCol.map((c) => (
                <div key={c.id} className="mg-card">
                  <p>{c.text}</p>
                  <div className="mg-card-actions">
                    <span>
                      {/* o nome da coluna de destino diz para onde o card vai */}
                      <button
                        type="button"
                        className="mg-link mg-link--move"
                        disabled={!prev}
                        onClick={() => prev && move(c.id, prev.id)}
                      >
                        ← {prev?.label ?? ""}
                      </button>
                      <button
                        type="button"
                        className="mg-link mg-link--move"
                        disabled={!next}
                        onClick={() => next && move(c.id, next.id)}
                      >
                        {next?.label ?? ""} →
                      </button>
                    </span>
                    <RemoveButton what={c.text} onClick={() => remove(c.id)} />
                  </div>
                </div>
              ))}
              {inCol.length === 0 && <p className="mg-col-empty">Nenhum card.</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
