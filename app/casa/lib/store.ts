"use client";

import { useCallback, useEffect, useState } from "react";
import { seed, type Store } from "./data";
import { seedFixed } from "./fixed";

const KEY = "casa-demo:v1";
export type Update = (fn: (s: Store) => Store) => void;

/** O exemplo inteiro num objeto só, salvo neste navegador. "Restaurar exemplo" volta aos dados fictícios. */
export function useStore() {
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    let s: Store | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) s = JSON.parse(raw) as Store;
      // exemplo salvo antes de existir a aba de renda fixa
      if (s && !s.fixed) s.fixed = seedFixed(new Date().getFullYear());
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStore(s ?? seed());
  }, []);

  const update: Update = useCallback((fn) => {
    setStore((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setStore(seed());
  }, []);

  return { store, update, reset };
}

export const uid = () => crypto.randomUUID();
