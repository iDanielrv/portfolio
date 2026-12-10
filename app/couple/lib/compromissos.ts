"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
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
  const [lista, setLista] = useState<Compromisso[] | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      setLista(await api<Compromisso[]>("/compromissos"));
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar();
    const onFocus = () => void carregar();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [carregar]);

  return {
    lista,
    erro,
    criar: async (c: NovoCompromisso) => {
      try {
        await api("/compromissos", { method: "POST", body: JSON.stringify(c) });
        await carregar();
        return true;
      } catch (e) {
        setErro((e as Error).message);
        return false;
      }
    },
    remover: async (id: string) => {
      setLista((l) => l?.filter((x) => x.id !== id) ?? l);
      try {
        await api(`/compromissos/${id}`, { method: "DELETE" });
      } catch (e) {
        setErro((e as Error).message);
      }
      await carregar();
    },
  };
}

export const hhmm = (hora: string | null) => (hora ? hora.slice(0, 5) : null);
