"use client";

import { currentMonth, monthLabel, shiftMonth } from "@/app/management/lib/goals";

export function MonthSwitch({ month, onChange, extra }: { month: string; onChange: (m: string) => void; extra?: string }) {
  return (
    <div className="mg-month">
      <button type="button" className="mg-month-btn" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Mês anterior">‹</button>
      <div className="mg-month-label">
        <h2>{monthLabel(month)}</h2>
        {extra && <p className="num">{extra}</p>}
      </div>
      <button type="button" className="mg-month-btn" onClick={() => onChange(shiftMonth(month, 1))} aria-label="Próximo mês">›</button>
      {month !== currentMonth() && (
        <button type="button" className="mg-link mg-link--move" onClick={() => onChange(currentMonth())}>
          Voltar para o mês atual
        </button>
      )}
    </div>
  );
}

export function Pills<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="cs-pills" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
