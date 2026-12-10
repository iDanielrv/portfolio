"use client";

import type { ReactNode } from "react";

/** Título e explicação de cada seção, com espaço para uma ação à direita. */
export function SectionHead({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="mg-head">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

/**
 * Formulário de inclusão: Enter ou o botão enviam. Usar <form> dá o Enter de
 * graça em todos os campos, inclusive no de data e no de valor.
 */
export function AddForm({
  onSubmit,
  label,
  children,
}: {
  onSubmit: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <form
      className="mg-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {children}
      <button type="submit" className="mg-btn">
        {label}
      </button>
    </form>
  );
}

export function RemoveButton({ what, onClick }: { what: string; onClick: () => void }) {
  return (
    <button type="button" className="mg-link" onClick={onClick} aria-label={`Remover ${what}`}>
      Remover
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="mg-empty">{children}</p>;
}
