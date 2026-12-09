"use client";

import { useState } from "react";
import type { Setter, Todo } from "../lib/types";
import { AddForm, Empty, RemoveButton, SectionHead } from "./ui";

export function TodoSection({ todos, setTodos }: { todos: Todo[]; setTodos: Setter<Todo[]> }) {
  const [text, setText] = useState("");

  const add = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [{ id: crypto.randomUUID(), text: trimmed, done: false, createdAt: Date.now() }, ...prev]);
    setText("");
  };
  const toggle = (id: string) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: string) => setTodos((prev) => prev.filter((t) => t.id !== id));
  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  const pending = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done);

  const item = (t: Todo) => (
    <li key={t.id}>
      {/* o texto faz parte do rótulo: clicar nele também marca a tarefa */}
      <label className={`mg-check ${t.done ? "is-done" : ""}`}>
        <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
        <span>{t.text}</span>
      </label>
      <RemoveButton what={t.text} onClick={() => remove(t.id)} />
    </li>
  );

  return (
    <>
      <SectionHead title="Afazeres" description="Tarefas do dia a dia da empresa." />

      <AddForm onSubmit={add} label="Adicionar">
        <input
          className="mg-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="O que precisa ser feito?"
          aria-label="Nova tarefa"
        />
      </AddForm>

      <div className="mg-group">
        <h2>
          Pendentes <span className="num">({pending.length})</span>
        </h2>
        <div className="mg-sheet">
          {pending.length ? <ul className="mg-list">{pending.map(item)}</ul> : <Empty>Nada pendente.</Empty>}
        </div>
      </div>

      {done.length > 0 && (
        <div className="mg-group">
          <div className="mg-block-head">
            <h2>
              Concluídos <span className="num">({done.length})</span>
            </h2>
            <button type="button" className="mg-link" onClick={clearDone}>
              Limpar concluídos
            </button>
          </div>
          <div className="mg-sheet">
            <ul className="mg-list">{done.map(item)}</ul>
          </div>
        </div>
      )}
    </>
  );
}
