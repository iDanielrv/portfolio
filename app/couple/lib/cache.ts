"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api } from "./api";

/**
 * O que já veio da API fica guardado por endereço (ex.: /tarefas?dono=a). Ao voltar
 * para uma tela, ela mostra na hora o que tinha e atualiza por trás.
 */
const dados = new Map<string, unknown>();
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (fn: () => void) => {
  ouvintes.add(fn);
  return () => void ouvintes.delete(fn);
};

export function limparCache() {
  dados.clear();
  avisar();
}

/** Muda o que está guardado (atualização otimista: a tela muda antes da API responder). */
export function mudar<T>(path: string, fn: (atual: T) => T) {
  const atual = dados.get(path) as T | undefined;
  if (atual !== undefined) {
    dados.set(path, fn(atual));
    avisar();
  }
}

/** Busca `path` na API; recarrega ao abrir a tela e quando a aba volta ao foco. */
export function useRecurso<T>(path: string) {
  const dado = useSyncExternalStore(assinar, () => (dados.get(path) as T | undefined) ?? null, () => null);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      dados.set(path, await api<T>(path));
      avisar();
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [path]);

  useEffect(() => {
    // busca na API: o estado só muda quando a resposta chega
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recarregar();
    const onFocus = () => void recarregar();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [recarregar]);

  /** Roda uma ação na API e depois recarrega; o erro aparece na tela. */
  const acao = useCallback(
    async (fn: () => Promise<unknown>) => {
      try {
        await fn();
        await recarregar();
        return true;
      } catch (e) {
        setErro((e as Error).message);
        await recarregar();
        return false;
      }
    },
    [recarregar],
  );

  return { dado, erro, recarregar, acao };
}
