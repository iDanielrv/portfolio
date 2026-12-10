"use client";

import { useState } from "react";
import { formatDate, todayISO } from "@/app/couple/shared/format";
import { Empty } from "@/app/couple/shared/ui";
import { hhmm, useCompromissos, type Compromisso } from "../lib/compromissos";
import type { Dono } from "../lib/tarefas";
import { Osso, OssoLista } from "./Skeleton";

const NOME: Record<Dono, string> = { a: "Daniel", b: "Monique", casal: "Casal" };

function diaLabel(data: string, hoje: string) {
  const amanha = new Date(`${hoje}T12:00:00`);
  amanha.setDate(amanha.getDate() + 1);
  const rel = data === hoje ? "Hoje" : data === amanha.toISOString().slice(0, 10) ? "Amanhã" : null;
  const dia = formatDate(data, { weekday: "long", day: "numeric", month: "long" });
  return rel ? `${rel}, ${dia}` : dia.charAt(0).toUpperCase() + dia.slice(1);
}

/**
 * Agenda de lembretes. `mostra` diz de quem aparecem os compromissos; `padrao` é o
 * dono de um compromisso novo. No casal dá para escolher para quem é.
 */
export function AgendaLista({ mostra, padrao, escolherDono }: { mostra: Dono[]; padrao: Dono; escolherDono?: boolean }) {
  const hoje = todayISO();
  const { lista, erro, criar, remover } = useCompromissos();
  const [titulo, setTitulo] = useState("");
  const [data, setData] = useState(hoje);
  const [hora, setHora] = useState("");
  const [nota, setNota] = useState("");
  const [dono, setDono] = useState<Dono>(padrao);
  const [verPassados, setVerPassados] = useState(false);
  const [aviso, setAviso] = useState("");

  const meus = (lista ?? []).filter((c) => mostra.includes(c.dono));
  const proximos = meus.filter((c) => c.data >= hoje);
  const passados = meus.filter((c) => c.data < hoje).reverse();

  const enviar = async () => {
    if (!titulo.trim()) return setAviso("Escreva o que é o compromisso.");
    if (!data) return setAviso("Escolha a data.");
    setAviso("");
    const ok = await criar({ dono, titulo: titulo.trim(), data, hora: hora || null, nota: nota.trim() || null });
    if (ok) {
      setTitulo("");
      setHora("");
      setNota("");
    }
  };

  return (
    <>
      <form className="mg-sheet cs-agenda-form" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
        <div className="mg-form" style={{ margin: 0 }}>
          <input className="mg-input" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Dentista, pagar o IPVA, aniversário da mãe" aria-label="Compromisso" maxLength={200} />
          <input type="date" className="mg-input" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data" />
          <input type="time" className="mg-input" value={hora} onChange={(e) => setHora(e.target.value)} aria-label="Hora (opcional)" title="Deixe vazio se for o dia todo" />
          <button type="submit" className="mg-btn">Marcar</button>
        </div>
        <div className="mg-form" style={{ margin: "8px 0 0" }}>
          <input className="mg-input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Nota (opcional): endereço, o que levar…" aria-label="Nota" maxLength={500} />
          {escolherDono && (
            <select className="mg-input mg-input--short" value={dono} onChange={(e) => setDono(e.target.value as Dono)} aria-label="De quem é">
              <option value="casal">Do casal</option>
              <option value="a">Do Daniel</option>
              <option value="b">Da Monique</option>
            </select>
          )}
        </div>
        {(aviso || erro) && <p role="alert" className="cs-login-erro" style={{ margin: "8px 0 0" }}>{aviso || erro}</p>}
      </form>

      {lista === null ? (
        <div className="cs-agenda">
          {[2, 1].map((n, i) => (
            <section key={i} className="cs-agenda-dia">
              <h3><Osso w={170} h={12} /></h3>
              <div className="mg-sheet"><OssoLista linhas={n} data={false} /></div>
            </section>
          ))}
        </div>
      ) : proximos.length ? (
        <Dias itens={proximos} hoje={hoje} padrao={escolherDono ? null : padrao} onRemover={remover} />
      ) : (
        <div className="mg-sheet"><Empty>Nada marcado daqui para frente. Marque um compromisso acima.</Empty></div>
      )}

      {passados.length > 0 && (
        <>
          <button type="button" className="mg-link" style={{ marginTop: 12, padding: 0 }} onClick={() => setVerPassados((v) => !v)} aria-expanded={verPassados}>
            {verPassados ? "Esconder os que já passaram" : `Ver os que já passaram (${passados.length})`}
          </button>
          {verPassados && <div className="cs-agenda-passados"><Dias itens={passados} hoje={hoje} padrao={escolherDono ? null : padrao} onRemover={remover} /></div>}
        </>
      )}
    </>
  );
}

/** `padrao` null mostra de quem é cada um (visão do casal); senão, só marca o que não é desse dono. */
function Dias({ itens, hoje, padrao, onRemover }: { itens: Compromisso[]; hoje: string; padrao: Dono | null; onRemover: (id: string) => void }) {
  const dias = new Map<string, Compromisso[]>();
  for (const c of itens) dias.set(c.data, [...(dias.get(c.data) ?? []), c]);
  return (
    <div className="cs-agenda">
      {[...dias.entries()].map(([data, cs]) => (
        <section key={data} className="cs-agenda-dia">
          <h3 className={data === hoje ? "cs-agenda-hoje" : undefined}>{diaLabel(data, hoje)}</h3>
          <ul className="mg-sheet mg-list">
            {cs.map((c) => (
              <li key={c.id}>
                <span className="cs-agenda-hora num">{hhmm(c.hora) ?? "dia todo"}</span>
                <div className="mg-grow">
                  {c.titulo}
                  {(c.nota || c.dono !== padrao) && (
                    <div className="cs-who">
                      {c.dono !== padrao && <span className={`cs-dono cs-dono--${c.dono}`}>{NOME[c.dono]}</span>}
                      {c.nota}
                    </div>
                  )}
                </div>
                <button type="button" className="mg-link" onClick={() => onRemover(c.id)} aria-label={`Apagar ${c.titulo}`}>Apagar</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
