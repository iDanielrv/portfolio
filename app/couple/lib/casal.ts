"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { todayISO } from "@/app/couple/shared/format";
import { currentMonth, shiftMonth } from "@/app/couple/shared/goals";
import { api, assinarSessao, lerSessao, type Who } from "./api";
import { useRecurso } from "./cache";
import type { CasaGoal, Entry, GoalMetric, Investment, Reserve, Store } from "./data";
import type { FixedIncome, FixedKind } from "./fixed";
import { NOMES, type Lancamento } from "./lancamentos";

/**
 * O painel do casal inteiro vindo da modan-api. Converte as respostas da API (em português)
 * para o `Store` que as telas e os cálculos de data.ts já usam, e expõe as ações.
 * Toda ação chama a API e depois recarrega tudo: o que o outro mudou também aparece.
 */

type ReservaApi = { id: string; nome: string; alvo: number; inicial: number; prazo: string | null; criadoEm: string };
type InvestimentoApi = {
  id: string; nome: string; tipo: string; aplicado: number; atual: number; atualizadoEm: string; criadoEm: string;
  historico: { data: string; valor: number }[];
};
type TituloApi = {
  id: string; nome: string; tipo: FixedKind; emissor: string | null; pessoa: Who; aplicado: number; taxa: number;
  inicio: string; vencimento: string; reservaId: string | null; resgatado: boolean;
};
type MetricaApi = "receber" | "guardar" | "limite-gasto" | "contagem" | "sim-nao";
type MetaApi = {
  id: string; titulo: string; escopo: "mes" | "ano"; periodo: string; metrica: MetricaApi; alvo: number;
  categoria: string | null; atual: number; feita: boolean;
};
type RegraApi = "meio-a-meio" | "proporcional";

const METRICA: Record<MetricaApi, GoalMetric> = {
  receber: "income", guardar: "saved", "limite-gasto": "spend-cap", contagem: "count", "sim-nao": "check",
};
const METRICA_API = Object.fromEntries(Object.entries(METRICA).map(([k, v]) => [v, k])) as Record<GoalMetric, MetricaApi>;

const paraEntry = (l: Lancamento): Entry => ({
  id: l.id,
  kind: l.tipo === "entrada" ? "income" : l.tipo === "saida" ? "expense" : "saving",
  desc: l.descricao,
  amount: l.valor,
  date: l.data,
  category: l.categoria ?? "Outros",
  who: l.pessoa,
  status: l.status === "pendente" ? "pending" : "ok",
  shared: l.doCasal || undefined,
  settled: l.acertado || undefined,
  reserveId: l.reservaId ?? undefined,
});

const fimDoMes = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, "0")}`;
};

/**
 * Patrimônio no fim de cada mês já fechado (até 12), a partir do que está guardado:
 * reservas (inicial + depósitos até o fim do mês) e o último valor de cada investimento naquele mês.
 * Começa no mês em que a primeira reserva ou investimento foi criado.
 */
function historico(reservas: ReservaApi[], investimentos: InvestimentoApi[], entries: Entry[]) {
  const inicios = [...reservas, ...investimentos].map((x) => x.criadoEm.slice(0, 7)).sort();
  if (!inicios.length) return [];
  const atual = currentMonth();
  const meses: string[] = [];
  for (let m = shiftMonth(atual, -1); m >= inicios[0] && meses.length < 12; m = shiftMonth(m, -1)) meses.unshift(m);

  return meses.map((m) => {
    const fim = fimDoMes(m);
    let valor = 0;
    for (const r of reservas) {
      if (r.criadoEm.slice(0, 7) > m) continue;
      valor += r.inicial;
      for (const e of entries) if (e.kind === "saving" && e.reserveId === r.id && e.date <= fim) valor += e.amount;
    }
    for (const i of investimentos) {
      if (i.criadoEm.slice(0, 7) > m) continue;
      const ate = i.historico.filter((h) => h.data <= fim);
      valor += ate.length ? ate[ate.length - 1].valor : i.aplicado;
    }
    return { month: m, value: Math.round(valor * 100) / 100 };
  });
}

export type NovoLancamentoCasal = Pick<Entry, "kind" | "desc" | "amount" | "date" | "category" | "who" | "status" | "shared" | "reserveId">;
export type NovaReserva = { name: string; target: number; start: number; deadline?: string };
export type NovoInvestimento = { name: string; kind: string; invested: number; current?: number };
export type NovaMeta = Pick<CasaGoal, "title" | "scope" | "period" | "metric" | "target" | "category">;

const json = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

export function useCasal() {
  const lanc = useRecurso<Lancamento[]>("/lancamentos");
  const res = useRecurso<ReservaApi[]>("/reservas");
  const inv = useRecurso<InvestimentoApi[]>("/investimentos");
  const rf = useRecurso<TituloApi[]>("/renda-fixa");
  const met = useRecurso<MetaApi[]>("/metas");
  const cfg = useRecurso<{ regra: RegraApi }>("/configuracao");
  const [erroAcao, setErroAcao] = useState("");

  const recursos = [lanc, res, inv, rf, met, cfg];
  const erro = erroAcao || recursos.find((r) => r.erro)?.erro || "";

  const store = useMemo<Store | null>(() => {
    if (!lanc.dado || !res.dado || !inv.dado || !rf.dado || !met.dado || !cfg.dado) return null;
    const entries = lanc.dado.map(paraEntry);
    return {
      names: NOMES,
      rule: cfg.dado.regra === "proporcional" ? "income" : "half",
      entries,
      reserves: res.dado.map((r): Reserve => ({ id: r.id, name: r.nome, target: r.alvo, start: r.inicial, deadline: r.prazo ?? undefined })),
      investments: inv.dado.map((i): Investment => ({ id: i.id, name: i.nome, kind: i.tipo, invested: i.aplicado, current: i.atual, updated: i.atualizadoEm })),
      fixed: rf.dado.map((t): FixedIncome => ({
        id: t.id, name: t.nome, kind: t.tipo, issuer: t.emissor ?? undefined, who: t.pessoa, invested: t.aplicado, rate: t.taxa,
        start: t.inicio, maturity: t.vencimento, reserveId: t.reservaId ?? undefined, redeemed: t.resgatado,
      })),
      goals: met.dado.map((m): CasaGoal => ({
        id: m.id, title: m.titulo, scope: m.escopo === "mes" ? "month" : "year", period: m.periodo, metric: METRICA[m.metrica],
        target: m.alvo, category: m.categoria ?? undefined, current: m.atual, done: m.feita,
      })),
      history: historico(res.dado, inv.dado, entries),
    };
  }, [lanc.dado, res.dado, inv.dado, rf.dado, met.dado, cfg.dado]);

  const recarregarTudo = useCallback(
    () => Promise.all([lanc.recarregar(), res.recarregar(), inv.recarregar(), rf.recarregar(), met.recarregar(), cfg.recarregar()]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lanc.recarregar, res.recarregar, inv.recarregar, rf.recarregar, met.recarregar, cfg.recarregar],
  );

  /** Roda uma chamada na API, recarrega tudo e devolve se deu certo (o erro aparece na tela). */
  const rodar = useCallback(
    async (fn: () => Promise<unknown>) => {
      try {
        await fn();
        setErroAcao("");
        return true;
      } catch (e) {
        setErroAcao((e as Error).message);
        return false;
      } finally {
        await recarregarTudo();
      }
    },
    [recarregarTudo],
  );

  // no servidor não há localStorage: lê a sessão do jeito seguro (null fora do navegador)
  const sessao = useSyncExternalStore(assinarSessao, lerSessao, () => null);
  const eu: Who = sessao?.pessoa.slug ?? "a";

  const acoes = {
    eu,
    // dinheiro
    lancar: (e: NovoLancamentoCasal) =>
      rodar(() => api("/lancamentos", json("POST", {
        pessoa: e.who,
        tipo: e.kind === "income" ? "entrada" : e.kind === "expense" ? "saida" : "guardado",
        descricao: e.desc,
        valor: e.amount,
        data: e.date,
        categoria: e.kind === "saving" ? null : e.category,
        doCasal: e.kind === "expense" && !!e.shared,
        status: e.status === "pending" ? "pendente" : "ok",
        reservaId: e.kind === "saving" ? e.reserveId : null,
      }))),
    marcarRecebido: (e: Entry) =>
      rodar(() => api(`/lancamentos/${e.id}`, json("PATCH", { status: "ok", data: e.date > todayISO() ? todayISO() : e.date }))),
    removerLancamento: (id: string) => rodar(() => api(`/lancamentos/${id}`, json("DELETE"))),
    // divisão
    acertar: () => rodar(() => api("/lancamentos/acertar", json("POST"))),
    mudarRegra: (rule: Store["rule"]) => rodar(() => api("/configuracao", json("PUT", { regra: rule === "income" ? "proporcional" : "meio-a-meio" }))),
    // patrimônio
    criarReserva: (r: NovaReserva) =>
      rodar(() => api("/reservas", json("POST", { nome: r.name, alvo: r.target, inicial: r.start, prazo: r.deadline || null }))),
    removerReserva: (id: string) => rodar(() => api(`/reservas/${id}`, json("DELETE"))),
    guardar: (r: Reserve, valor: number) =>
      rodar(() => api("/lancamentos", json("POST", {
        pessoa: eu, tipo: "guardado", descricao: `Depósito: ${r.name}`, valor, data: todayISO(), categoria: null, doCasal: false, reservaId: r.id,
      }))),
    criarInvestimento: (i: NovoInvestimento) =>
      rodar(() => api("/investimentos", json("POST", { nome: i.name, tipo: i.kind, aplicado: i.invested, atual: i.current ?? null }))),
    atualizarInvestimento: (id: string, atual: number) => rodar(() => api(`/investimentos/${id}`, json("PATCH", { atual }))),
    removerInvestimento: (id: string) => rodar(() => api(`/investimentos/${id}`, json("DELETE"))),
    // renda fixa
    criarTitulo: (f: Omit<FixedIncome, "id" | "redeemed">) =>
      rodar(() => api("/renda-fixa", json("POST", {
        nome: f.name, tipo: f.kind, emissor: f.issuer ?? null, pessoa: f.who, aplicado: f.invested, taxa: f.rate,
        inicio: f.start, vencimento: f.maturity, reservaId: f.reserveId ?? null,
      }))),
    resgatar: (id: string, resgatado: boolean) => rodar(() => api(`/renda-fixa/${id}`, json("PATCH", { resgatado }))),
    removerTitulo: (id: string) => rodar(() => api(`/renda-fixa/${id}`, json("DELETE"))),
    // metas
    criarMeta: (g: NovaMeta) =>
      rodar(() => api("/metas", json("POST", {
        titulo: g.title, escopo: g.scope === "month" ? "mes" : "ano", periodo: g.period, metrica: METRICA_API[g.metric],
        alvo: g.target, categoria: g.category ?? null,
      }))),
    mudarMeta: (id: string, p: { current?: number; done?: boolean }) =>
      rodar(() => api(`/metas/${id}`, json("PATCH", { atual: p.current, feita: p.done }))),
    removerMeta: (id: string) => rodar(() => api(`/metas/${id}`, json("DELETE"))),
  };

  return { store, erro, acoes };
}

export type AcoesCasal = ReturnType<typeof useCasal>["acoes"];
