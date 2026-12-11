"use client";

import { api } from "./api";
import { mudar, useRecurso } from "./cache";

export type Dono = "a" | "b" | "casal";
export type Tarefa = { id: string; dono: Dono; texto: string; feita: boolean; data: string | null; criadoEm: string; feitaEm: string | null };

/**
 * Afazeres vindos da API. Sem `dono`, traz todos.
 * Recarrega quando a aba volta ao foco: o que o outro mudou aparece sem F5.
 */
export function useTarefas(dono?: Dono) {
  const path = `/tarefas${dono ? `?dono=${dono}` : ""}`;
  const { dado: tarefas, erro, acao } = useRecurso<Tarefa[]>(path);

  return {
    tarefas,
    erro,
    criar: (texto: string, data: string | null, d: Dono = dono ?? "casal") =>
      acao(() => api("/tarefas", { method: "POST", body: JSON.stringify({ dono: d, texto, data }) })),
    alternar: (t: Tarefa) => {
      // marca na hora e confirma com a API
      mudar<Tarefa[]>(path, (l) => l.map((x) => (x.id === t.id ? { ...x, feita: !x.feita } : x)));
      return acao(() => api(`/tarefas/${t.id}`, { method: "PATCH", body: JSON.stringify({ feita: !t.feita }) }));
    },
    remover: (id: string) => {
      mudar<Tarefa[]>(path, (l) => l.filter((x) => x.id !== id));
      return acao(() => api(`/tarefas/${id}`, { method: "DELETE" }));
    },
  };
}
