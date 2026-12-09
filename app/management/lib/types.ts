import type { Dispatch, SetStateAction } from "react";

export type Section = "dashboard" | "todos" | "notes" | "kanban" | "calendar" | "finance" | "goals";

/** Setter aceito por todas as seções (o do useLocalStorage tem esta forma). */
export type Setter<T> = Dispatch<SetStateAction<T>>;

export type Todo = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

export type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
};

export type KanbanColumn = "todo" | "doing" | "done";

export type KanbanCard = {
  id: string;
  text: string;
  column: KanbanColumn;
};

export type CalendarEvent = {
  id: string;
  title: string;
  /** AAAA-MM-DD, data local */
  date: string;
};

export type FinanceEntry = {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  /** AAAA-MM-DD, data local */
  date: string;
};

/**
 * - count: alvo numérico ("fechar 2 clientes"), avança com +1
 * - check: sim ou não ("publicar portfólio")
 * - percent: metas antigas, de antes do alvo numérico; mantêm a barra de arrastar
 */
export type GoalKind = "count" | "check" | "percent";

export type Goal = {
  id: string;
  title: string;
  /** AAAA-MM. Metas antigas não têm: recebem o mês em que forem abertas. */
  month?: string;
  kind?: GoalKind;
  target?: number;
  current?: number;
  done?: boolean;
  /** só nas metas "percent" */
  progress?: number;
  /** cria uma cópia zerada no mês seguinte */
  repeat?: boolean;
  /** id da meta do mês anterior que gerou esta cópia */
  copiedFrom?: string;
};
