"use client";

import { useState } from "react";
import { formatDate, todayISO } from "@/app/management/lib/format";
import { AddForm, Empty, RemoveButton, SectionHead } from "@/app/management/components/ui";
import type { Store } from "../lib/data";
import { uid, type Update } from "../lib/store";
import { ListaAfazeres } from "./ListaAfazeres";

export function Agenda({ s, update }: { s: Store; update: Update }) {
  const today = todayISO();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const proximos = s.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <SectionHead title="Agenda e afazeres" description="Os compromissos e o que o casal precisa fazer junto." />

      <div className="cs-two">
        <section>
          <div className="mg-group">
            <h2>Compromissos</h2>
            <AddForm label="Marcar" onSubmit={() => {
              if (!title.trim() || !date) return;
              update((st) => ({ ...st, events: [...st.events, { id: uid(), title: title.trim(), date }] }));
              setTitle("");
            }}>
              <input className="mg-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Compromisso…" aria-label="Compromisso" />
              <input type="date" className="mg-input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" />
            </AddForm>
            <div className="mg-sheet">
              {proximos.length ? (
                <ul className="mg-list">
                  {proximos.map((x) => (
                    <li key={x.id}>
                      <div className="mg-date num">
                        <b>{x.date === today ? "Hoje" : formatDate(x.date, { day: "2-digit", month: "2-digit" })}</b>
                        {formatDate(x.date, { weekday: "short" })}
                      </div>
                      <span className="mg-grow">{x.title}</span>
                      <RemoveButton what={x.title} onClick={() => update((st) => ({ ...st, events: st.events.filter((e) => e.id !== x.id) }))} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>Nada marcado.</Empty>
              )}
            </div>
          </div>
        </section>

        <section>
          <h2 className="cs-col-title">Afazeres do casal</h2>
          <ListaAfazeres dono="casal" />
        </section>
      </div>
    </>
  );
}
