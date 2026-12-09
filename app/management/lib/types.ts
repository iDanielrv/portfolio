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

export type Goal = {
  id: string;
  title: string;
  progress: number;
};
