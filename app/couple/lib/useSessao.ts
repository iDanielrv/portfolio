"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { assinarSessao, lerSessao, type Sessao } from "./api";

const nada = () => () => {};

/**
 * Sessão atual, sem esperar um efeito: ao navegar entre telas ela já vem pronta,
 * então a tela não fica vazia. Sem sessão, manda para o login guardando para onde voltar.
 */
export function useSessao(): Sessao | null {
  const sessao = useSyncExternalStore(assinarSessao, lerSessao, () => null);
  // no servidor (e no primeiro render do navegador) ainda não dá para ler o localStorage
  const noNavegador = useSyncExternalStore(nada, () => true, () => false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (noNavegador && !sessao) {
      router.replace(`/couple/login?next=${encodeURIComponent(pathname + window.location.hash)}`);
    }
  }, [noNavegador, sessao, router, pathname]);

  return sessao;
}
