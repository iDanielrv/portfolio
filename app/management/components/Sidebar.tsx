"use client";

import type { Section } from "../lib/types";
import { logout } from "../login/actions";

export const NAV: { id: Section; slug: string; label: string }[] = [
  { id: "dashboard", slug: "resumo", label: "Resumo" },
  { id: "todos", slug: "afazeres", label: "Afazeres" },
  { id: "kanban", slug: "kanban", label: "Kanban" },
  { id: "calendar", slug: "calendario", label: "Calendário" },
  { id: "finance", slug: "financeiro", label: "Financeiro" },
  { id: "goals", slug: "metas", label: "Metas" },
  { id: "notes", slug: "notas", label: "Notas" },
];

export function Sidebar({
  active,
  counts,
  companyName,
  onCompanyNameChange,
}: {
  active: Section;
  counts: Partial<Record<Section, number>>;
  companyName: string;
  onCompanyNameChange: (name: string) => void;
}) {
  return (
    <aside className="mg-rail">
      <div>
        <label htmlFor="mg-company" className="sr-only">
          Nome da empresa
        </label>
        <input
          id="mg-company"
          className="mg-company"
          value={companyName}
          onChange={(e) => onCompanyNameChange(e.target.value)}
          // nome vazio deixaria o painel sem título: volta ao padrão ao sair do campo
          onBlur={(e) => !e.target.value.trim() && onCompanyNameChange("Nossa Empresa")}
          spellCheck={false}
        />
        <p className="mg-company-hint">Clique no nome para renomear</p>
      </div>

      <nav className="mg-nav" aria-label="Seções do painel">
        {NAV.map((item) => {
          const count = counts[item.id];
          return (
            <a
              key={item.id}
              href={`#${item.slug}`}
              aria-current={active === item.id ? "page" : undefined}
            >
              {item.label}
              {count ? <span className="mg-count num">{count}</span> : null}
            </a>
          );
        })}
      </nav>

      <div className="mg-rail-foot">
        <p style={{ margin: 0 }}>Os dados ficam salvos só neste navegador.</p>
        <form action={logout}>
          <button type="submit" className="mg-link mg-logout">Sair</button>
        </form>
      </div>
    </aside>
  );
}
