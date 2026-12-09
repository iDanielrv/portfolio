/**
 * Painel do casal — exemplo para avaliar o desenho.
 * Dados fictícios, guardados só neste navegador (localStorage).
 */
import { fromISO, todayISO } from "@/app/management/lib/format";
import { seedFixed, type FixedIncome } from "./fixed";
import { currentMonth, shiftMonth } from "@/app/management/lib/goals";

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

export type Task = { id: string; text: string; done: boolean; date?: string };
export type CalEvent = { id: string; title: string; date: string };

export type Store = {
  names: Record<Who, string>;
  rule: "half" | "income";
  entries: Entry[];
  reserves: Reserve[];
  investments: Investment[];
  fixed: FixedIncome[];
  goals: CasaGoal[];
  tasks: Task[];
  events: CalEvent[];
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

/* ── dados de exemplo ── */

let n = 0;
const id = () => `x${++n}`;

export function seed(): Store {
  n = 0;
  const now = currentMonth();
  const today = todayISO();
  // o ano inteiro até o mês atual, para as metas do ano terem base
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(now, i - 11));
  const entries: Entry[] = [];
  const add = (e: Omit<Entry, "id">) => {
    // no mês corrente, só o que já aconteceu até hoje (exceto o que está a receber)
    if (e.date > today && e.status === "ok") return;
    entries.push({ id: id(), ...e });
  };
  const reserves: Reserve[] = [
    { id: "r1", name: "Reserva de emergência", target: 30000, start: 8000 },
    { id: "r2", name: "Viagem para o Chile", target: 12000, start: 1200, deadline: `${Number(now.slice(0, 4)) + 1}-07` },
    { id: "r3", name: "Carro", target: 40000, start: 2000 },
  ];

  months.forEach((m, i) => {
    const d = (day: number) => `${m}-${String(day).padStart(2, "0")}`;
    const wiggle = (base: number, k: number) => Math.round(base * (1 + 0.12 * Math.sin(i * 1.7 + k)));
    add({ kind: "income", desc: "Salário", amount: 5200, date: d(5), category: "Salário", who: "a", status: "ok" });
    add({ kind: "income", desc: "Salário", amount: 4300, date: d(5), category: "Salário", who: "b", status: "ok" });
    if (i % 2 === 0) add({ kind: "income", desc: "Site para cliente", amount: wiggle(1800, 1), date: d(18), category: "Freelance", who: "a", status: "ok" });
    if (i === 5 || i === 11) add({ kind: "income", desc: "Bônus semestral", amount: 2100, date: d(20), category: "Bônus", who: "b", status: "ok" });
    add({ kind: "income", desc: "Rendimento Tesouro", amount: wiggle(140, 2), date: d(1), category: "Rendimentos", who: "a", status: "ok" });

    add({ kind: "expense", desc: "Aluguel", amount: 1800, date: d(8), category: "Moradia", who: "a", status: "ok", shared: true });
    add({ kind: "expense", desc: "Luz, água e internet", amount: wiggle(420, 3), date: d(10), category: "Contas da casa", who: "b", status: "ok", shared: true });
    add({ kind: "expense", desc: "Mercado do mês", amount: wiggle(780, 4), date: d(6), category: "Mercado", who: i % 2 ? "a" : "b", status: "ok", shared: true });
    add({ kind: "expense", desc: "Feira e padaria", amount: wiggle(310, 5), date: d(21), category: "Mercado", who: i % 2 ? "b" : "a", status: "ok", shared: true });
    add({ kind: "expense", desc: "Restaurantes", amount: wiggle(460, 6), date: d(14), category: "Alimentação fora", who: "a", status: "ok" });
    add({ kind: "expense", desc: "Combustível", amount: wiggle(380, 7), date: d(12), category: "Transporte", who: "a", status: "ok" });
    add({ kind: "expense", desc: "Barzinho", amount: wiggle(120, 10), date: d(2), category: "Lazer", who: "a", status: "ok" });
    add({ kind: "expense", desc: "Cinema e passeios", amount: wiggle(340, 8), date: d(16), category: "Lazer", who: "b", status: "ok" });
    add({ kind: "expense", desc: "Streaming e apps", amount: 119.8, date: d(3), category: "Assinaturas", who: "b", status: "ok", shared: true });
    add({ kind: "expense", desc: "Ração e veterinário", amount: wiggle(210, 9), date: d(4), category: "Pets", who: "b", status: "ok", shared: true });
    if (i === 2 || i === 8) add({ kind: "expense", desc: "Consulta e exames", amount: 380, date: d(22), category: "Saúde", who: "a", status: "ok" });

    add({ kind: "saving", desc: "Depósito na reserva", amount: 800, date: d(7), category: "Reservas", who: "a", status: "ok", reserveId: "r1" });
    add({ kind: "saving", desc: "Depósito na viagem", amount: 600, date: d(7), category: "Reservas", who: "b", status: "ok", reserveId: "r2" });
    add({ kind: "saving", desc: "Depósito no carro", amount: 500, date: d(25), category: "Reservas", who: "a", status: "ok", reserveId: "r3" });
  });
  // a receber no mês corrente
  entries.push({ id: id(), kind: "income", desc: "Landing page (2ª parcela)", amount: 1500, date: `${now}-20`, category: "Freelance", who: "a", status: "pending" });
  // meses anteriores já acertados entre os dois
  for (const e of entries) if (e.shared && !e.date.startsWith(now)) e.settled = true;

  const investments: Investment[] = [
    { id: "i1", name: "Tesouro Selic", kind: "Renda fixa", invested: 12000, current: 12860, updated: today },
    { id: "i2", name: "CDB 110% do CDI", kind: "Renda fixa", invested: 8000, current: 8415, updated: today },
    { id: "i3", name: "Fundos imobiliários", kind: "Renda variável", invested: 5000, current: 5230, updated: today },
  ];

  const store: Store = {
    names: { a: "Daniel", b: "Monique" },
    rule: "half",
    entries,
    reserves,
    investments,
    fixed: seedFixed(Number(now.slice(0, 4))),
    goals: [
      { id: id(), title: "Guardar R$ 2.500 este mês", scope: "month", period: now, metric: "saved", target: 2500 },
      { id: id(), title: "Gastar até R$ 400 com lazer", scope: "month", period: now, metric: "spend-cap", target: 400, category: "Lazer" },
      { id: id(), title: "Fechar 2 clientes de freelance", scope: "month", period: now, metric: "count", target: 2, current: 1 },
      { id: id(), title: "Revisar o seguro do carro", scope: "month", period: now, metric: "check", target: 1, done: false },
      { id: id(), title: `Receber R$ 130 mil em ${now.slice(0, 4)}`, scope: "year", period: now.slice(0, 4), metric: "income", target: 130000 },
      { id: id(), title: `Guardar R$ 24 mil em ${now.slice(0, 4)}`, scope: "year", period: now.slice(0, 4), metric: "saved", target: 24000 },
    ],
    tasks: [
      { id: id(), text: "Pagar IPVA", done: false, date: `${shiftMonth(now, 1)}-15` },
      { id: id(), text: "Comprar presente de aniversário da mãe", done: false, date: `${now}-18` },
      { id: id(), text: "Cancelar assinatura que não usamos", done: true },
      { id: id(), text: "Pesquisar passagens para o Chile", done: false },
    ],
    events: [
      { id: id(), title: "Jantar com os amigos", date: `${now}-13` },
      { id: id(), title: "Consulta do pet", date: `${now}-22` },
      { id: id(), title: "Ceia de Natal", date: `${now}-24` },
    ],
    history: [],
  };
  // patrimônio nos meses fechados: reservas até aquele mês + investimentos crescendo devagar
  store.history = months.slice(0, -1).map((m, i) => {
    const savedUntil = entries.filter((e) => e.kind === "saving" && e.date <= `${m}-31`).reduce((s, e) => s + e.amount, 0);
    const start = reserves.reduce((s, r) => s + r.start, 0);
    const inv = 26505 - (months.length - 1 - i) * 210;
    return { month: m, value: Math.round(start + savedUntil + inv) };
  });
  return store;
}
