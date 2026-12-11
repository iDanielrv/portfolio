"use client";

import { useEffect, useState } from "react";

/** Seção atual pelo #hash do endereço; recarregar ou voltar no navegador mantém o lugar. */
export function useSecao<T extends string>(slugs: readonly T[]): T {
  const [secao, setSecao] = useState<T>(slugs[0]);
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1) as T;
      setSecao(slugs.includes(h) ? h : slugs[0]);
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [slugs]);
  return secao;
}
