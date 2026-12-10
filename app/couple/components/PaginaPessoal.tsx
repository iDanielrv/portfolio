"use client";

import { sair } from "../lib/api";
import { useSessao } from "../lib/useSessao";
import type { Dono } from "../lib/tarefas";
import { ListaAfazeres } from "./ListaAfazeres";

export function PaginaPessoal({ dono, nome }: { dono: Dono; nome: string }) {
  const sessao = useSessao();
  if (!sessao) return null;
  return (
    <div className="mg cs-page">
      <div className="cs-hub">
      <header className="cs-hub-head">
        <div>
          <a href="/couple" className="mg-link cs-back">MoDan</a>
          <h1>Afazeres {dono === "b" ? "da" : "do"} {nome}</h1>
        </div>
        <button type="button" className="mg-link" onClick={sair}>Sair</button>
      </header>
      <ListaAfazeres dono={dono} />
      </div>
    </div>
  );
}
