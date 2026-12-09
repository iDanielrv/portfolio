"use client";

import { useState } from "react";
import { formatDate, todayISO } from "../lib/format";
import type { CalendarEvent, Setter } from "../lib/types";
import { AddForm, Empty, RemoveButton, SectionHead } from "./ui";

export function CalendarSection({
  events,
  setEvents,
}: {
  events: CalendarEvent[];
  setEvents: Setter<CalendarEvent[]>;
}) {
  const today = todayISO();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);

  const add = () => {
    if (!title.trim() || !date) return;
    setEvents((prev) => [...prev, { id: crypto.randomUUID(), title: title.trim(), date }]);
    setTitle("");
  };
  const remove = (id: string) => setEvents((prev) => prev.filter((e) => e.id !== id));

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = sorted.filter((e) => e.date >= today);
  // passados: o mais recente primeiro
  const past = sorted.filter((e) => e.date < today).reverse();

  const item = (e: CalendarEvent) => (
    <li key={e.id}>
      <div className="mg-date num">
        <b>{e.date === today ? "Hoje" : formatDate(e.date, { day: "2-digit", month: "2-digit" })}</b>
        {formatDate(e.date, { weekday: "short" })}
      </div>
      <span className="mg-grow">{e.title}</span>
      <RemoveButton what={e.title} onClick={() => remove(e.id)} />
    </li>
  );

  return (
    <>
      <SectionHead title="Calendário" description="Datas e compromissos importantes." />

      <AddForm onSubmit={add} label="Adicionar">
        <input
          className="mg-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Compromisso…"
          aria-label="Compromisso"
        />
        <input
          type="date"
          className="mg-input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Data"
        />
      </AddForm>

      <div className="mg-group">
        <h2>Próximos</h2>
        <div className="mg-sheet">
          {upcoming.length ? <ul className="mg-list">{upcoming.map(item)}</ul> : <Empty>Nada agendado.</Empty>}
        </div>
      </div>

      {past.length > 0 && (
        <div className="mg-group">
          <h2>Já passaram</h2>
          <div className="mg-sheet">
            <ul className="mg-list">{past.map(item)}</ul>
          </div>
        </div>
      )}
    </>
  );
}
