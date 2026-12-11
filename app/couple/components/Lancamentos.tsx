"use client";

import { useState } from "react";
import { formatBRL, formatDate, parseBRL, todayISO } from "@/app/couple/shared/format";
import { Empty } from "@/app/couple/shared/ui";
import type { Who } from "../lib/api";
import { CATEGORIAS_ENTRADA, CATEGORIAS_SAIDA, NOMES, type Lancamento, type NovoLancamento } from "../lib/lancamentos";
import { OssoLista } from "./Skeleton";

/** Formulário de lançamento: entrada ou saída, com categoria e "conta do casal". */
export function NovoLancamentoForm({ pessoa, onCriar }: { pessoa: Who; onCriar: (l: NovoLancamento) => Promise<boolean> }) {
  const [tipo, setTipo] = useState<NovoLancamento["tipo"]>("saida");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("Mercado");
  const [data, setData] = useState(todayISO());
  const [doCasal, setDoCasal] = useState(false);
  const [erro, setErro] = useState("");

  const trocarTipo = (t: NovoLancamento["tipo"]) => {
    setTipo(t);
    setCategoria(t === "entrada" ? "Salário" : "Mercado");
  };

  const enviar = async () => {
    const v = parseBRL(valor);
    if (!descricao.trim()) return setErro("Escreva uma descrição.");
    if (v === null) return setErro("Digite um valor maior que zero, por exemplo 1.250,00.");
    setErro("");
    const ok = await onCriar({ pessoa, tipo, descricao: descricao.trim(), valor: v, data, categoria, doCasal: tipo === "saida" && doCasal });
    if (ok) {
      setDescricao("");
      setValor("");
    }
  };

  return (
    <form className="mg-sheet mg-newgoal" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
      <div className="cs-tabs" role="group" aria-label="Tipo de lançamento" style={{ marginBottom: 10 }}>
        <button type="button" aria-pressed={tipo === "saida"} onClick={() => trocarTipo("saida")}>Saída</button>
        <button type="button" aria-pressed={tipo === "entrada"} onClick={() => trocarTipo("entrada")}>Entrada</button>
      </div>
      <div className="mg-form" style={{ margin: 0 }}>
        <input className="mg-input" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder={tipo === "entrada" ? "Ex.: Site para cliente, salário" : "Ex.: Mercado, internet da empresa"} aria-label="Descrição" maxLength={200} />
        <input className="mg-input mg-input--short num" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="R$ 0,00" inputMode="decimal" aria-label="Valor" />
        <select className="mg-input mg-input--short" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoria">
          {(tipo === "entrada" ? CATEGORIAS_ENTRADA : CATEGORIAS_SAIDA).map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" className="mg-input" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data" />
        <button type="submit" className="mg-btn">Lançar</button>
      </div>
      {tipo === "saida" && (
        <label className="mg-repeat">
          <input type="checkbox" checked={doCasal} onChange={(e) => setDoCasal(e.target.checked)} /> Conta do casal (entra na divisão)
        </label>
      )}
      {erro && <p role="alert" className="cs-login-erro" style={{ margin: "8px 0 0" }}>{erro}</p>}
    </form>
  );
}

/** Lista de lançamentos. `mostrarPessoa` põe o nome de quem lançou (visão do casal). */
export function ListaLancamentos({ lista, onRemover, mostrarPessoa }: { lista: Lancamento[] | null; onRemover?: (id: string) => void; mostrarPessoa?: boolean }) {
  return (
    <div className="mg-sheet">
      {lista === null ? (
        <OssoLista linhas={4} valor />
      ) : lista.length ? (
        <ul className="mg-list">
          {lista.map((l) => (
            <li key={l.id}>
              <div className="mg-date num">
                <b>{formatDate(l.data, { day: "2-digit", month: "2-digit" })}</b>
                {l.categoria ?? "—"}
              </div>
              <div className="mg-grow">
                {l.descricao}
                {(mostrarPessoa || l.doCasal || l.status === "pendente" || l.tipo === "guardado") && (
                  <div className="cs-who">
                    {[
                      mostrarPessoa ? NOMES[l.pessoa] : "",
                      l.doCasal ? "conta do casal" : "",
                      l.tipo === "guardado" ? "guardado numa reserva" : "",
                      l.status === "pendente" ? (l.tipo === "entrada" ? "a receber" : "a pagar") : "",
                    ].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
              <span className={`mg-amount num ${l.tipo === "entrada" ? "mg-in" : l.tipo === "saida" ? "mg-out" : ""}`}>
                {l.tipo === "entrada" ? "+ " : l.tipo === "saida" ? "− " : "→ "}
                {formatBRL(l.valor)}
              </span>
              {onRemover && <button type="button" className="mg-link" onClick={() => onRemover(l.id)} aria-label={`Apagar ${l.descricao}`}>Apagar</button>}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Nenhum lançamento neste mês.</Empty>
      )}
    </div>
  );
}
