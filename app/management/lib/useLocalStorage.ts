"use client";

import { useCallback, useEffect, useState } from "react";

type SetValue<T> = (next: T | ((prev: T) => T)) => void;

/**
 * Estado guardado no localStorage deste navegador.
 *
 * - Só grava quando o valor muda por ação de quem usa (abrir o painel não
 *   grava mais os valores padrão).
 * - `ready` avisa quando o valor salvo já foi lido, para a tela não piscar
 *   com os padrões antes dos dados reais.
 * - Outra aba com o painel aberto recebe as mudanças (evento `storage`), em
 *   vez de uma aba sobrescrever a outra.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) setValue(JSON.parse(stored) as T);
      } catch {
        // valor corrompido: segue com o padrão
      }
    };
    // localStorage não existe no servidor: só dá para ler depois de montar
    read();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === key) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const set: SetValue<T> = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // armazenamento cheio ou bloqueado: o valor fica só na memória
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, set, ready] as const;
}
