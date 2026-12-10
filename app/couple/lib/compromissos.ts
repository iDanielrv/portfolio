"use client";

import { api } from "./api";
import { mudar, useRecurso } from "./cache";
import type { Dono } from "./tarefas";

export type Compromisso = {
  id: string;
  dono: Dono;
  titulo: string;
  data: string;
  /** "HH:mm:ss" ou null quando é o dia todo */
  hora: string | null;
  nota: string | null;
  criadoEm: string;
};

export type NovoCompromisso = { dono: Dono; titulo: string; data: string; hora: string | null; nota: string | null };

/** A agenda inteira (os três donos); cada tela filtra o que mostra. */
export function useCompromissos() {
  const { dado: lista, erro, acao } = useRecurso<Compromisso[]>("/compromissos");
  return {
    lista,
    erro,
    criar: (n: NovoCompromisso) => acao(() => api("/compromissos", { method: "POST", body: JSON.stringify(n) })),
    remover: (id: string) => {
      mudar<Compromisso[]>("/compromissos", (x) => x.filter((i) => i.id !== id));
      return acao(() => api(`/compromissos/${id}`, { method: "DELETE" }));
    },
  };
}

export const hhmm = (hora: string | null) => (hora ? hora.slice(0, 5) : null);
