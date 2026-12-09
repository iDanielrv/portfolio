"use client";

import { useState } from "react";
import { formatBRL, formatDate, parseBRL, todayISO } from "../lib/format";
import type { FinanceEntry, Setter } from "../lib/types";
import { AddForm, Empty, RemoveButton, SectionHead } from "./ui";

export function FinanceSection({
  entries,
  setEntries,
}: {
  entries: FinanceEntry[];
  setEntries: Setter<FinanceEntry[]>;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<FinanceEntry["type"]>("income");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");

  const add = () => {
    const value = parseBRL(amount);
    if (!description.trim()) return setError("Escreva uma descrição para o lançamento.");
    if (value === null) return setError("Digite um valor maior que zero, por exemplo 1.250,00.");
    setEntries((prev) => [{ id: crypto.randomUUID(), description: description.trim(), amount: value, type, date }, ...prev]);
    setDescription("");
    setAmount("");
    setError("");
  };
  const remove = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const income = entries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const expense = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
  const balance = income - expense;
  // mais recente primeiro, pela data do lançamento (não pela ordem em que foi digitado)
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <SectionHead title="Financeiro" description="Entradas e saídas do negócio." />

      <div className="mg-sheet mg-totals">
        <div>
          <span>Entradas</span>
          <strong className="mg-in num">{formatBRL(income)}</strong>
        </div>
        <div>
          <span>Saídas</span>
          <strong className="mg-out num">{formatBRL(expense)}</strong>
        </div>
        <div>
          <span>Saldo</span>
          <strong className={`num ${balance < 0 ? "mg-out" : ""}`}>{formatBRL(balance)}</strong>
        </div>
      </div>

      <AddForm onSubmit={add} label="Lançar">
        <select
          className="mg-input mg-input--short"
          value={type}
          onChange={(e) => setType(e.target.value as FinanceEntry["type"])}
          aria-label="Tipo"
        >
          <option value="income">Entrada</option>
          <option value="expense">Saída</option>
        </select>
        <input
          className="mg-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição…"
          aria-label="Descrição"
        />
        <input
          className="mg-input mg-input--short num"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="R$ 0,00"
          inputMode="decimal"
          aria-label="Valor em reais"
        />
        <input
          type="date"
          className="mg-input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Data"
        />
      </AddForm>
      {error && (
        <p role="alert" className="mg-out" style={{ margin: "-12px 0 20px", fontSize: 14 }}>
          {error}
        </p>
      )}

      <div className="mg-sheet">
        {sorted.length ? (
          <ul className="mg-list">
            {sorted.map((e) => (
              <li key={e.id}>
                <div className="mg-date num">
                  <b>{formatDate(e.date, { day: "2-digit", month: "2-digit" })}</b>
                  {formatDate(e.date, { year: "numeric" })}
                </div>
                <span className="mg-grow">{e.description}</span>
                <span className={`mg-amount num ${e.type === "income" ? "mg-in" : "mg-out"}`}>
                  {e.type === "income" ? "+ " : "− "}
                  {formatBRL(e.amount)}
                </span>
                <RemoveButton what={e.description} onClick={() => remove(e.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Nenhum lançamento ainda. Registre a primeira entrada ou saída acima.</Empty>
        )}
      </div>
    </>
  );
}
