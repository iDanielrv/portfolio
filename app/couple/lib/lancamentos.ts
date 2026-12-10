"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type Who } from "./api";

export const NOMES: Record<Who, string> = { a: "Daniel", b: "Monique" };

export const CATEGORIAS_ENTRADA = ["Salário", "Empresa", "Freelance", "Bônus", "Rendimentos", "Outros"];
export const CATEGORIAS_SAIDA = [
  "Moradia", "Contas da casa", "Mercado", "Alimentação fora", "Transporte", "Saúde",
  "Lazer", "Assinaturas", "Pets", "Empresa", "Impostos", "Outros",
];

export type Lancamento = {
  id: string;
  pessoa: Who;
  tipo: "entrada" | "saida";
  descricao: string;
  valor: number;
  data: string;
  categoria: string | null;
  doCasal: boolean;
  criadoEm: string;
};

export type NovoLancamento = Omit<Lancamento, "id" | "criadoEm">;

/** Lançamentos do mês (AAAA-MM). Sem `pessoa`, os dois: é o que o casal usa. */
export function useLancamentos(mes: string, pessoa?: Who) {
  const [lista, setLista] = useState<Lancamento[] | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      setLista(await api<Lancamento[]>(`/lancamentos?mes=${mes}${pessoa ? `&pessoa=${pessoa}` : ""}`));
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [mes, pessoa]);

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
    criar: async (l: NovoLancamento) => {
      try {
        await api("/lancamentos", { method: "POST", body: JSON.stringify(l) });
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
        await api(`/lancamentos/${id}`, { method: "DELETE" });
      } catch (e) {
        setErro((e as Error).message);
      }
      await carregar();
    },
  };
}

export function totais(lista: Lancamento[]) {
  const entrou = lista.filter((l) => l.tipo === "entrada").reduce((s, l) => s + l.valor, 0);
  const saiu = lista.filter((l) => l.tipo === "saida").reduce((s, l) => s + l.valor, 0);
  return { entrou, saiu, saldo: entrou - saiu };
}

export function porCategoria(lista: Lancamento[]) {
  const m = new Map<string, number>();
  for (const l of lista) if (l.tipo === "saida") m.set(l.categoria ?? "Sem categoria", (m.get(l.categoria ?? "Sem categoria") ?? 0) + l.valor);
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
