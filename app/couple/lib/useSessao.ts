"use client";

import { useEffect, useState } from "react";
import { lerSessao, type Sessao } from "./api";

/** Sessão atual; sem ela, manda para o login guardando para onde voltar. */
export function useSessao(): Sessao | null {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  useEffect(() => {
    const s = lerSessao();
    if (!s) {
      window.location.replace(`/couple/login?next=${encodeURIComponent(location.pathname + location.hash)}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessao(s);
  }, []);
  return sessao;
}
