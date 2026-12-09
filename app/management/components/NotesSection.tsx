"use client";

import { useState } from "react";
import type { Note, Setter } from "../lib/types";
import { Empty, SectionHead } from "./ui";

export function NotesSection({ notes, setNotes }: { notes: Note[]; setNotes: Setter<Note[]> }) {
  // mais recente primeiro: a data mostrada na lista agora explica a ordem
  const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
  const [selectedId, setSelectedId] = useState<string | null>(sorted[0]?.id ?? null);
  const selected = notes.find((n) => n.id === selectedId) ?? null;

  const addNote = () => {
    const note: Note = { id: crypto.randomUUID(), title: "", content: "", updatedAt: Date.now() };
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
  };

  const update = (patch: Partial<Note>) => {
    if (!selected) return;
    setNotes((prev) => prev.map((n) => (n.id === selected.id ? { ...n, ...patch, updatedAt: Date.now() } : n)));
  };

  const remove = (id: string) => {
    // ao excluir, abre a nota seguinte em vez de deixar o editor vazio
    const idx = sorted.findIndex((n) => n.id === id);
    const next = sorted[idx + 1] ?? sorted[idx - 1] ?? null;
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setSelectedId(next?.id ?? null);
  };

  return (
    <>
      <SectionHead
        title="Notas"
        description="Ideias, combinados e lembretes do negócio."
        action={
          <button type="button" className="mg-btn" onClick={addNote}>
            Nova nota
          </button>
        }
      />

      {notes.length === 0 ? (
        <div className="mg-sheet">
          <Empty>Nenhuma nota ainda. Use “Nova nota” para começar.</Empty>
        </div>
      ) : (
        <div className="mg-notes">
          <ul className="mg-sheet mg-list" style={{ overflow: "hidden" }}>
            {sorted.map((n) => (
              <li key={n.id} style={{ padding: 0, display: "block" }}>
                <button
                  type="button"
                  className="mg-note-item"
                  aria-current={selectedId === n.id ? "true" : undefined}
                  onClick={() => setSelectedId(n.id)}
                >
                  <span className="mg-note-title">{n.title || "Sem título"}</span>
                  <small>{new Date(n.updatedAt).toLocaleDateString("pt-BR")}</small>
                </button>
              </li>
            ))}
          </ul>

          <div className="mg-sheet mg-editor">
            {selected ? (
              <>
                <input
                  className="mg-editor-title"
                  value={selected.title}
                  onChange={(e) => update({ title: e.target.value })}
                  placeholder="Título"
                  aria-label="Título da nota"
                />
                <textarea
                  value={selected.content}
                  onChange={(e) => update({ content: e.target.value })}
                  placeholder="Escreva aqui…"
                  aria-label="Texto da nota"
                />
                <div className="mg-editor-bar">
                  <span>
                    Salva automaticamente ·{" "}
                    {new Date(selected.updatedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                  <button type="button" className="mg-link" onClick={() => remove(selected.id)}>
                    Excluir nota
                  </button>
                </div>
              </>
            ) : (
              <Empty>Escolha uma nota na lista.</Empty>
            )}
          </div>
        </div>
      )}
    </>
  );
}
