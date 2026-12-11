"use client";

import { api, type Who } from "./api";
import { mudar, useRecurso } from "./cache";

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
  const path = `/lancamentos?mes=${mes}${pessoa ? `&pessoa=${pessoa}` : ""}`;
  const { dado: lista, erro, acao } = useRecurso<Lancamento[]>(path);
  return {
    lista,
    erro,
    criar: (n: NovoLancamento) => acao(() => api("/lancamentos", { method: "POST", body: JSON.stringify(n) })),
    remover: (id: string) => {
      mudar<Lancamento[]>(path, (x) => x.filter((i) => i.id !== id));
      return acao(() => api(`/lancamentos/${id}`, { method: "DELETE" }));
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
