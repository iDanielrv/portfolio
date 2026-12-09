"use client";

import { useState } from "react";
import type { Goal, Setter } from "../lib/types";
import { AddForm, Empty, RemoveButton, SectionHead } from "./ui";

export function GoalsSection({ goals, setGoals }: { goals: Goal[]; setGoals: Setter<Goal[]> }) {
  const [title, setTitle] = useState("");

  const add = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setGoals((prev) => [...prev, { id: crypto.randomUUID(), title: trimmed, progress: 0 }]);
    setTitle("");
  };
  const setProgress = (id: string, progress: number) =>
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, progress } : g)));
  const remove = (id: string) => setGoals((prev) => prev.filter((g) => g.id !== id));

  return (
    <>
      <SectionHead title="Metas do mês" description="Objetivos que vocês estão perseguindo. Arraste a barra para marcar o progresso." />

      <AddForm onSubmit={add} label="Adicionar">
        <input
          className="mg-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nova meta…"
          aria-label="Nova meta"
        />
      </AddForm>

      {goals.length ? (
        <div style={{ display: "grid", gap: 12 }}>
          {goals.map((g) => (
            <div key={g.id} className="mg-sheet mg-goal">
              <div className="mg-goal-top">
                <strong>{g.title}</strong>
                <span className="mg-goal-pct num">{g.progress === 100 ? "Concluída" : `${g.progress}%`}</span>
                <RemoveButton what={g.title} onClick={() => remove(g.id)} />
              </div>
              {/* antes havia o controle e, embaixo, uma barra repetindo o mesmo valor: agora o controle é a barra */}
              <input
                type="range"
                className="mg-range"
                min={0}
                max={100}
                step={5}
                value={g.progress}
                onChange={(e) => setProgress(g.id, Number(e.target.value))}
                aria-label={`Progresso de ${g.title}`}
                style={{ "--p": `${g.progress}%` } as React.CSSProperties}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="mg-sheet">
          <Empty>Nenhuma meta definida ainda.</Empty>
        </div>
      )}
    </>
  );
}
