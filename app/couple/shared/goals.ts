import { todayISO } from "./format";
import type { Goal } from "./types";

/** "2026-12" */
export function currentMonth(): string {
  return todayISO().slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "dezembro de 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

/** Metas antigas ({ id, title, progress }) viram metas "percent" do mês informado. */
export function normalizeGoal(g: Goal, fallbackMonth: string): Goal {
  return {
    ...g,
    month: g.month ?? fallbackMonth,
    kind: g.kind ?? "percent",
    progress: g.kind === undefined || g.kind === "percent" ? (g.progress ?? 0) : g.progress,
  };
}

/** Progresso de 0 a 1, qualquer que seja o tipo da meta. */
export function goalRatio(g: Goal): number {
  switch (g.kind) {
    case "count":
      return g.target ? Math.min(1, (g.current ?? 0) / g.target) : 0;
    case "check":
      return g.done ? 1 : 0;
    default:
      return Math.min(1, (g.progress ?? 0) / 100);
  }
}

export function isReached(g: Goal): boolean {
  return goalRatio(g) >= 1;
}

export type MonthTime =
  | { phase: "past" }
  | { phase: "future" }
  | { phase: "current"; elapsed: number; daysLeft: number };

/**
 * Onde o mês está. `elapsed` conta o dia de hoje inteiro: no dia 9 de um mês
 * de 31 dias, 9/31 ≈ 29% do mês já foi.
 */
export function monthTime(month: string): MonthTime {
  const now = currentMonth();
  if (month < now) return { phase: "past" };
  if (month > now) return { phase: "future" };
  const day = new Date().getDate();
  const total = daysInMonth(month);
  return { phase: "current", elapsed: day / total, daysLeft: total - day };
}

export type Pace = "reached" | "ahead" | "on-track" | "behind";

/**
 * Compara o progresso com quanto do mês já passou. "Adiantada" exige uma
 * folga de 15 pontos, para a meta não alternar de rótulo a cada +1.
 */
export function goalPace(g: Goal, elapsed: number): Pace {
  const r = goalRatio(g);
  if (r >= 1) return "reached";
  if (r >= elapsed + 0.15) return "ahead";
  if (r >= elapsed) return "on-track";
  return "behind";
}

export const PACE_LABEL: Record<Pace, string> = {
  reached: "Atingida",
  ahead: "Adiantada",
  "on-track": "No ritmo",
  behind: "Atrasada",
};

/**
 * Copia para `month` as metas marcadas para repetir no mês anterior, zeradas,
 * sem duplicar as que já foram copiadas.
 */
export function repeatsFor(goals: Goal[], month: string): Goal[] {
  const prev = shiftMonth(month, -1);
  const copied = new Set(goals.filter((g) => g.month === month && g.copiedFrom).map((g) => g.copiedFrom));
  return goals
    .filter((g) => g.month === prev && g.repeat && !copied.has(g.id))
    .map((g) => ({
      id: crypto.randomUUID(),
      title: g.title,
      month,
      kind: g.kind,
      target: g.target,
      current: g.kind === "count" ? 0 : undefined,
      done: g.kind === "check" ? false : undefined,
      progress: g.kind === "percent" ? 0 : undefined,
      repeat: true,
      copiedFrom: g.id,
    }));
}
