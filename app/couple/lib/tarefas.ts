"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export type Dono = "a" | "b" | "casal";
export type Tarefa = { id: string; dono: Dono; texto: string; feita: boolean; data: string | null; criadoEm: string; feitaEm: string | null };

/**
 * Afazeres vindos da API. Sem `dono`, traz todos.
 * Recarrega quando a aba volta ao foco: o que o outro mudou aparece sem F5.
 */
export function useTarefas(dono?: Dono) {
  const [tarefas, setTarefas] = useState<Tarefa[] | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      setTarefas(await api<Tarefa[]>(`/tarefas${dono ? `?dono=${dono}` : ""}`));
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [dono]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar();
    const onFocus = () => void carregar();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [carregar]);

  const acao = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  return {
    tarefas,
    erro,
    criar: (texto: string, data: string | null, d: Dono = dono ?? "casal") =>
      acao(() => api("/tarefas", { method: "POST", body: JSON.stringify({ dono: d, texto, data }) })),
    alternar: (t: Tarefa) => {
      // marca na hora e confirma com a API
      setTarefas((l) => l?.map((x) => (x.id === t.id ? { ...x, feita: !x.feita } : x)) ?? l);
      return acao(() => api(`/tarefas/${t.id}`, { method: "PATCH", body: JSON.stringify({ feita: !t.feita }) }));
    },
    remover: (id: string) => {
      setTarefas((l) => l?.filter((x) => x.id !== id) ?? l);
      return acao(() => api(`/tarefas/${id}`, { method: "DELETE" }));
    },
  };
}
