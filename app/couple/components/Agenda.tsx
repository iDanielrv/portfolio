"use client";

import { SectionHead } from "@/app/couple/shared/ui";
import { AgendaLista } from "./AgendaLista";
import { ListaAfazeres } from "./ListaAfazeres";

/** Agenda do casal: os compromissos dos dois e os do casal num lugar só, mais os afazeres do casal. */
export function Agenda() {
  return (
    <>
      <SectionHead title="Agenda e afazeres" description="Os compromissos do Daniel, da Monique e do casal num lugar só." />
      <div className="cs-two">
        <section>
          <h2 className="cs-col-title">Agenda</h2>
          <AgendaLista mostra={["casal", "a", "b"]} padrao="casal" escolherDono />
        </section>
        <section>
          <h2 className="cs-col-title">Afazeres do casal</h2>
          <ListaAfazeres dono="casal" />
        </section>
      </div>
    </>
  );
}
