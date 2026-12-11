"use client";

import { useState } from "react";
import { formatDate, todayISO } from "@/app/couple/shared/format";
import { Empty } from "@/app/couple/shared/ui";
import { useTarefas, type Dono } from "../lib/tarefas";
import { OssoLista } from "./Skeleton";

/** Afazeres de um dono (Daniel, Monique ou casal), lidos e salvos na API. */
export function ListaAfazeres({ dono }: { dono: Dono }) {
  const { tarefas, erro, criar, alternar, remover } = useTarefas(dono);
  const [texto, setTexto] = useState("");
  const [data, setData] = useState("");
  const [verFeitas, setVerFeitas] = useState(false);
  const hoje = todayISO();

  const pendentes = (tarefas ?? []).filter((t) => !t.feita);
  const feitas = (tarefas ?? []).filter((t) => t.feita);

  return (
    <div className="mg-group">
      <form
        className="mg-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!texto.trim()) return;
          void criar(texto.trim(), data || null);
          setTexto("");
          setData("");
        }}
      >
        <input className="mg-input" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O que precisa ser feito?" aria-label="Novo afazer" maxLength={300} />
        <input type="date" className="mg-input" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data (opcional)" title="Data (opcional)" />
        <button type="submit" className="mg-btn">Adicionar</button>
      </form>
      {erro && <p role="alert" className="cs-login-erro">{erro}</p>}

      <div className="mg-sheet">
        {tarefas === null ? (
          <OssoLista linhas={3} data={false} />
        ) : pendentes.length ? (
          <ul className="mg-list">
            {pendentes.map((t) => (
              <li key={t.id}>
                <label className="mg-check">
                  <input type="checkbox" checked={false} onChange={() => void alternar(t)} />
                  <span>
                    {t.texto}
                    {t.data && (
                      <span className={`cs-who ${t.data < hoje ? "mg-out" : ""}`}>
                        {" · "}{t.data < hoje ? "atrasado, era " : t.data === hoje ? "" : "até "}
                        {t.data === hoje ? "hoje" : formatDate(t.data, { day: "2-digit", month: "2-digit" })}
                      </span>
                    )}
                  </span>
                </label>
                <button type="button" className="mg-link" onClick={() => void remover(t.id)} aria-label={`Apagar ${t.texto}`}>Apagar</button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Nada pendente. Adicione um afazer acima.</Empty>
        )}
      </div>

      {feitas.length > 0 && (
        <>
          <button type="button" className="mg-link" style={{ marginTop: 12 }} onClick={() => setVerFeitas((v) => !v)}>
            {verFeitas ? "Esconder" : "Ver"} os feitos ({feitas.length})
          </button>
          {verFeitas && (
            <div className="mg-sheet" style={{ marginTop: 8 }}>
              <ul className="mg-list">
                {feitas.map((t) => (
                  <li key={t.id}>
                    <label className="mg-check is-done">
                      <input type="checkbox" checked onChange={() => void alternar(t)} />
                      <span>{t.texto}</span>
                    </label>
                    <button type="button" className="mg-link" onClick={() => void remover(t.id)} aria-label={`Apagar ${t.texto}`}>Apagar</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
