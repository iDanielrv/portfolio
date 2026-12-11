/**
 * Painel do casal: tipos e cálculos. Os dados vêm da modan-api (lib/casal.ts);
 * os cálculos ficam aqui, no front.
 */
import { fromISO, todayISO } from "@/app/couple/shared/format";
import type { FixedIncome } from "./fixed";
import { currentMonth, shiftMonth } from "@/app/couple/shared/goals";

export type Who = "a" | "b";

export type Entry = {
  id: string;
  /** income = entrou · expense = gastou · saving = guardou numa reserva */
  kind: "income" | "expense" | "saving";
  desc: string;
  amount: number;
  /** AAAA-MM-DD */
  date: string;
  category: string;
  /** quem recebeu ou pagou */
  who: Who;
  /** pending = a receber (receita) ou a pagar (despesa) */
  status: "ok" | "pending";
  /** despesa do casal, entra na divisão de contas */
  shared?: boolean;
  settled?: boolean;
  reserveId?: string;
};

export type Reserve = { id: string; name: string; target: number; start: number; deadline?: string };
export type Investment = { id: string; name: string; kind: string; invested: number; current: number; updated: string };

export type GoalMetric = "income" | "saved" | "spend-cap" | "count" | "check";
export type CasaGoal = {
  id: string;
  title: string;
  scope: "month" | "year";
  /** AAAA-MM (mês) ou AAAA (ano) */
  period: string;
  metric: GoalMetric;
  target: number;
  /** só em spend-cap */
  category?: string;
  current?: number;
  done?: boolean;
};


export type Store = {
  names: Record<Who, string>;
  rule: "half" | "income";
  entries: Entry[];
  reserves: Reserve[];
  investments: Investment[];
  fixed: FixedIncome[];
  goals: CasaGoal[];
  /** patrimônio no fim de cada mês já fechado */
  history: { month: string; value: number }[];
};

export const CATEGORIES = [
  "Moradia",
  "Contas da casa",
  "Mercado",
  "Alimentação fora",
  "Transporte",
  "Saúde",
  "Lazer",
  "Assinaturas",
  "Pets",
  "Presentes",
  "Outros",
];
export const INCOME_CATEGORIES = ["Salário", "Freelance", "MEI", "Bônus", "Rendimentos", "Outros"];

/* ── cálculos ── */

export const inMonth = (e: { date: string }, month: string) => e.date.startsWith(month);
const sum = (xs: number[]) => Math.round(xs.reduce((s, x) => s + x, 0) * 100) / 100;

export function monthTotals(entries: Entry[], month: string) {
  const m = entries.filter((e) => inMonth(e, month));
  const income = sum(m.filter((e) => e.kind === "income" && e.status === "ok").map((e) => e.amount));
  const toReceive = sum(m.filter((e) => e.kind === "income" && e.status === "pending").map((e) => e.amount));
  const spent = sum(m.filter((e) => e.kind === "expense").map((e) => e.amount));
  const saved = sum(m.filter((e) => e.kind === "saving").map((e) => e.amount));
  return { income, toReceive, spent, saved, free: Math.round((income - spent - saved) * 100) / 100 };
}

export function byCategory(entries: Entry[], month: string) {
  const map = new Map<string, number>();
  for (const e of entries) {
    if (e.kind !== "expense" || !inMonth(e, month)) continue;
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);
}

export function byPerson(entries: Entry[], month: string) {
  const out = { a: { income: 0, spent: 0 }, b: { income: 0, spent: 0 } };
  for (const e of entries) {
    if (!inMonth(e, month)) continue;
    if (e.kind === "income" && e.status === "ok") out[e.who].income += e.amount;
    if (e.kind === "expense") out[e.who].spent += e.amount;
  }
  return out;
}

/** Os últimos `n` meses até `month`, com entradas e saídas (gastos + guardado ficam separados). */
export function monthSeries(entries: Entry[], month: string, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const m = shiftMonth(month, i - n + 1);
    const t = monthTotals(entries, m);
    return { month: m, income: t.income, spent: t.spent };
  });
}

export function reserveSaved(r: Reserve, entries: Entry[]) {
  return sum([r.start, ...entries.filter((e) => e.kind === "saving" && e.reserveId === r.id).map((e) => e.amount)]);
}

/** Média guardada por mês nos últimos 3 meses fechados. */
export function reserveMonthly(r: Reserve, entries: Entry[]) {
  const now = currentMonth();
  const months = [1, 2, 3].map((i) => shiftMonth(now, -i));
  const total = sum(
    entries.filter((e) => e.kind === "saving" && e.reserveId === r.id && months.some((m) => inMonth(e, m))).map((e) => e.amount),
  );
  return Math.round((total / 3) * 100) / 100;
}

/** Mês em que a reserva chega ao alvo, no ritmo atual (null se não está guardando). */
export function reserveEta(r: Reserve, entries: Entry[]) {
  const left = r.target - reserveSaved(r, entries);
  if (left <= 0) return currentMonth();
  const monthly = reserveMonthly(r, entries);
  if (monthly <= 0) return null;
  return shiftMonth(currentMonth(), Math.ceil(left / monthly));
}

export function netWorth(s: Store) {
  return sum([...s.reserves.map((r) => reserveSaved(r, s.entries)), ...s.investments.map((i) => i.current)]);
}

/**
 * Divisão das despesas do casal ainda não acertadas.
 * Regra "half" = 50/50; "income" = proporcional ao que cada um recebeu no mês.
 * Devolve quem deve a quem e quanto.
 */
export function split(s: Store, month: string) {
  const open = s.entries.filter((e) => e.kind === "expense" && e.shared && !e.settled);
  const total = sum(open.map((e) => e.amount));
  const paid = { a: sum(open.filter((e) => e.who === "a").map((e) => e.amount)), b: sum(open.filter((e) => e.who === "b").map((e) => e.amount)) };
  const inc = byPerson(s.entries, month);
  const incomeTotal = inc.a.income + inc.b.income;
  const shareA = s.rule === "half" || incomeTotal === 0 ? 0.5 : inc.a.income / incomeTotal;
  const owesA = Math.round((total * shareA - paid.a) * 100) / 100;
  return {
    open,
    total,
    paid,
    shareA,
    debtor: (owesA > 0 ? "a" : "b") as Who,
    creditor: (owesA > 0 ? "b" : "a") as Who,
    amount: Math.abs(owesA),
  };
}

/** Valor atual de uma meta, lido dos lançamentos quando a meta é de dinheiro. */
export function goalValue(g: CasaGoal, entries: Entry[]) {
  const scoped = entries.filter((e) => e.date.startsWith(g.period));
  switch (g.metric) {
    case "income":
      return sum(scoped.filter((e) => e.kind === "income" && e.status === "ok").map((e) => e.amount));
    case "saved":
      return sum(scoped.filter((e) => e.kind === "saving").map((e) => e.amount));
    case "spend-cap":
      return sum(scoped.filter((e) => e.kind === "expense" && e.category === g.category).map((e) => e.amount));
    case "count":
      return g.current ?? 0;
    case "check":
      return g.done ? 1 : 0;
  }
}

/** Quanto do período já passou (0 a 1), contando hoje inteiro. */
export function elapsed(g: CasaGoal) {
  const today = fromISO(todayISO());
  if (g.scope === "month") {
    const now = currentMonth();
    if (g.period < now) return 1;
    if (g.period > now) return 0;
    const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    return today.getDate() / days;
  }
  const year = Number(g.period);
  if (year < today.getFullYear()) return 1;
  if (year > today.getFullYear()) return 0;
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  return (today.getTime() - start + 86400000) / (end - start);
}

export type Pace = "reached" | "ahead" | "on-track" | "behind" | "over" | "within";

export function goalPace(g: CasaGoal, entries: Entry[]): { ratio: number; pace: Pace | null } {
  const v = goalValue(g, entries);
  const ratio = g.target ? v / g.target : 0;
  const t = elapsed(g);
  if (g.metric === "check") return { ratio, pace: ratio >= 1 ? "reached" : null };
  if (g.metric === "spend-cap") {
    // limite de gasto: ruim é gastar mais rápido do que o período passa
    if (ratio > 1) return { ratio, pace: "over" };
    return { ratio, pace: ratio <= t + 0.05 ? "within" : "behind" };
  }
  if (ratio >= 1) return { ratio, pace: "reached" };
  if (t === 0) return { ratio, pace: null };
  if (ratio >= t + 0.15) return { ratio, pace: "ahead" };
  if (ratio >= t) return { ratio, pace: "on-track" };
  return { ratio, pace: "behind" };
}

export const PACE_TEXT: Record<Pace, string> = {
  reached: "Atingida",
  ahead: "Adiantada",
  "on-track": "No ritmo",
  behind: "Atrasada",
  over: "Estourou",
  within: "Dentro do limite",
};
