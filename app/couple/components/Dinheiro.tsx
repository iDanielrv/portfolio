"use client";

import { useState } from "react";
import { formatBRL, formatDate, parseBRL, todayISO } from "@/app/couple/shared/format";
import { currentMonth } from "@/app/couple/shared/goals";
import { Empty, SectionHead } from "@/app/couple/shared/ui";
import { byCategory, byPerson, CATEGORIES, INCOME_CATEGORIES, inMonth, monthSeries, monthTotals, type Entry, type Store, type Who } from "../lib/data";
import type { AcoesCasal } from "../lib/casal";
import { CategoryBars, MonthColumns } from "./charts";
import { MonthSwitch, Pills } from "./bits";

type Filter = "all" | Who | "pending";

export function Dinheiro({ s, a }: { s: Store; a: AcoesCasal }) {
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState<Filter>("all");
  const t = monthTotals(s.entries, month);
  const people = byPerson(s.entries, month);

  const list = s.entries
    .filter((e) => inMonth(e, month))
    .filter((e) => (filter === "all" ? true : filter === "pending" ? e.status === "pending" : e.who === filter))
    .sort((a, b) => b.date.localeCompare(a.date));

  const markReceived = (e: Entry) => void a.marcarRecebido(e);
  const remove = (id: string) => void a.removerLancamento(id);

  return (
    <>
      <SectionHead title="Dinheiro" description="Tudo o que entrou, saiu e foi guardado, de qualquer origem." />
      <MonthSwitch month={month} onChange={setMonth} />

      <div className="mg-sheet cs-stats">
        <div><span>Entrou</span><strong className="num">{formatBRL(t.income)}</strong></div>
        <div><span>Gastou</span><strong className="num">{formatBRL(t.spent)}</strong></div>
        <div><span>Guardou</span><strong className="num">{formatBRL(t.saved)}</strong></div>
        <div><span>Sobrou</span><strong className={`num ${t.free < 0 ? "mg-out" : ""}`}>{formatBRL(t.free)}</strong></div>
      </div>
      {t.toReceive > 0 && <p className="cs-hint num">A receber neste mês: <b>{formatBRL(t.toReceive)}</b></p>}

      <NewEntry s={s} a={a} />

      <div className="cs-two">
        <section className="mg-sheet cs-card">
          <h2>Gastos por categoria</h2>
          <CategoryBars data={byCategory(s.entries, month)} />
        </section>
        <section className="mg-sheet cs-card">
          <h2>Por pessoa</h2>
          {(["a", "b"] as Who[]).map((w) => (
            <div key={w} style={{ marginBottom: 12 }}>
              <strong>{s.names[w]}</strong>
              <div className="cs-row"><span className="mg-sub" style={{ margin: 0 }}>Recebeu</span><b className="num">{formatBRL(people[w].income)}</b></div>
              <div className="cs-row"><span className="mg-sub" style={{ margin: 0 }}>Pagou</span><b className="num">{formatBRL(people[w].spent)}</b></div>
            </div>
          ))}
        </section>
      </div>

      <section className="mg-sheet cs-card" style={{ marginBottom: 24 }}>
        <h2>Últimos 6 meses</h2>
        <MonthColumns data={monthSeries(s.entries, month, 6)} />
      </section>

      <div className="mg-group">
        <h2>Lançamentos</h2>
        <Pills
          label="Filtrar lançamentos"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: "Todos" },
            { id: "a", label: s.names.a },
            { id: "b", label: s.names.b },
            { id: "pending", label: "A receber" },
          ]}
        />
        <div className="mg-sheet">
          {list.length ? (
            <ul className="mg-list">
              {list.map((e) => (
                <li key={e.id}>
                  <div className="mg-date num"><b>{formatDate(e.date, { day: "2-digit", month: "2-digit" })}</b>{e.category}</div>
                  <div className="mg-grow">
                    {e.desc}
                    <div className="cs-who">
                      {e.kind === "income" ? (e.status === "pending" ? "a receber por" : "recebido por") : e.kind === "saving" ? "guardado por" : "pago por"} {s.names[e.who]}
                      {e.shared ? " · conta do casal" : ""}
                    </div>
                  </div>
                  {e.status === "pending" && (
                    <button type="button" className="cs-badge cs-badge--pending" style={{ border: 0, cursor: "pointer" }} onClick={() => markReceived(e)} title="Marcar como recebido">
                      A receber · marcar recebido
                    </button>
                  )}
                  <span className={`mg-amount num ${e.kind === "income" ? "mg-in" : e.kind === "expense" ? "mg-out" : ""}`}>
                    {e.kind === "income" ? "+ " : e.kind === "expense" ? "− " : "→ "}
                    {formatBRL(e.amount)}
                  </span>
                  <button type="button" className="mg-link" onClick={() => remove(e.id)} aria-label={`Remover ${e.desc}`}>Remover</button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nenhum lançamento com esse filtro.</Empty>
          )}
        </div>
      </div>
    </>
  );
}

function NewEntry({ s, a }: { s: Store; a: AcoesCasal }) {
  const [kind, setKind] = useState<Entry["kind"]>("expense");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Mercado");
  const [reserveId, setReserveId] = useState(s.reserves[0]?.id ?? "");
  const [who, setWho] = useState<Who>(a.eu);
  const [date, setDate] = useState(todayISO());
  const [shared, setShared] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const cats = kind === "income" ? INCOME_CATEGORIES : CATEGORIES;
  const changeKind = (k: Entry["kind"]) => {
    setKind(k);
    setCategory(k === "income" ? "Salário" : "Mercado");
  };

  const submit = async () => {
    const value = parseBRL(amount);
    const reserve = s.reserves.find((r) => r.id === (reserveId || s.reserves[0]?.id));
    if (kind === "saving" && !reserve) return setError("Crie uma reserva em Patrimônio para guardar dinheiro nela.");
    const text = desc.trim() || (kind === "saving" ? `Depósito: ${reserve?.name ?? ""}` : "");
    if (!text) return setError("Escreva uma descrição.");
    if (value === null) return setError("Digite um valor maior que zero, por exemplo 250,00.");
    const ok = await a.lancar({
      kind,
      desc: text,
      amount: value,
      date,
      who,
      category: kind === "saving" ? "Reservas" : category,
      status: kind === "income" && pending ? "pending" : "ok",
      shared: kind === "expense" ? shared : undefined,
      reserveId: kind === "saving" ? reserve?.id : undefined,
    });
    if (!ok) return;
    setDesc("");
    setAmount("");
    setError("");
  };

  return (
    <form className="mg-sheet mg-newgoal" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <div className="cs-tabs" role="group" aria-label="Tipo de lançamento" style={{ marginBottom: 10 }}>
        {([["expense", "Gasto"], ["income", "Entrada"], ["saving", "Guardar"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => changeKind(k)}>{l}</button>
        ))}
      </div>
      <div className="mg-form" style={{ margin: 0 }}>
        <input className="mg-input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={kind === "income" ? "Ex.: Salário, site para cliente" : kind === "saving" ? "Descrição (opcional)" : "Ex.: Mercado da semana"} aria-label="Descrição" />
        <input className="mg-input mg-input--short num" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="R$ 0,00" inputMode="decimal" aria-label="Valor" />
        {kind === "saving" ? (
          <select className="mg-input mg-input--short" value={reserveId} onChange={(e) => setReserveId(e.target.value)} aria-label="Reserva">
            {s.reserves.length ? s.reserves.map((r) => <option key={r.id} value={r.id}>{r.name}</option>) : <option value="">Nenhuma reserva ainda</option>}
          </select>
        ) : (
          <select className="mg-input mg-input--short" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        <select className="mg-input mg-input--short" value={who} onChange={(e) => setWho(e.target.value as Who)} aria-label={kind === "income" ? "Quem recebeu" : "Quem pagou"}>
          <option value="a">{kind === "income" ? "Recebido por" : "Pago por"} {s.names.a}</option>
          <option value="b">{kind === "income" ? "Recebido por" : "Pago por"} {s.names.b}</option>
        </select>
        <input type="date" className="mg-input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" />
        <button type="submit" className="mg-btn">Lançar</button>
      </div>
      {kind === "expense" && (
        <label className="mg-repeat"><input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} /> Conta do casal (entra na divisão)</label>
      )}
      {kind === "income" && (
        <label className="mg-repeat"><input type="checkbox" checked={pending} onChange={(e) => setPending(e.target.checked)} /> Ainda vai receber</label>
      )}
      {error && <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>}
    </form>
  );
}
