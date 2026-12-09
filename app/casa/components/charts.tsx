"use client";

import { useState } from "react";
import { formatBRL } from "@/app/management/lib/format";

/*
 * Gráficos em SVG puro, sem biblioteca.
 * Cores validadas para daltonismo: entradas em azul-caneta, saídas em laranja.
 * Texto sempre na tinta do texto; a cor fica só na marca.
 */
export const C_IN = "#2443c8";
export const C_OUT = "#c25a1f";
const GRID = "#e3e7ee";
const INK2 = "#556070";

const compact = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k`.replace(".", ",") : String(Math.round(v)));
const shortMonth = (m: string) => {
  const [y, mm] = m.split("-").map(Number);
  return new Date(y, mm - 1, 1).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
};

/** Teto "redondo" para o eixo: 1, 2, 2,5 ou 5 × potência de 10. */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((x) => x >= v)!;
}

/** Barra vertical com cantos de 4px só no topo (base reta, no eixo). */
function colPath(x: number, y: number, w: number, h: number) {
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** Gastos por categoria: barras horizontais ordenadas, valor na ponta. Uma série, sem legenda. */
export function CategoryBars({ data }: { data: { label: string; value: number }[] }) {
  if (!data.length) return <p className="mg-sub">Nenhum gasto neste mês.</p>;
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="cs-hbars" role="table" aria-label="Gastos por categoria">
      {data.map((d) => (
        <div key={d.label} className="cs-hbar" role="row">
          <span role="rowheader">{d.label}</span>
          <div className="cs-hbar-track" role="cell">
            <i style={{ width: `${Math.max(2, (d.value / max) * 100)}%`, background: C_IN }} />
            <b className="num">{formatBRL(d.value)}</b>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Entradas × saídas por mês: colunas lado a lado, legenda, dica ao passar o mouse. */
export function MonthColumns({ data }: { data: { month: string; income: number; spent: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 240, L = 44, R = 8, T = 12, B = 28;
  const max = niceMax(Math.max(...data.flatMap((d) => [d.income, d.spent])));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => k * max);
  const band = (W - L - R) / data.length;
  const bw = Math.min(24, band / 3);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const h = hover !== null ? data[hover] : null;

  return (
    <figure className="cs-chart">
      <div className="cs-legend">
        <span><i style={{ background: C_IN }} /> Entradas</span>
        <span><i style={{ background: C_OUT }} /> Gastos</span>
      </div>
      <div style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Entradas e gastos por mês" onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={INK2}>{compact(t)}</text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = L + band * i + band / 2;
            return (
              <g key={d.month} onMouseEnter={() => setHover(i)}>
                <rect x={L + band * i} y={T} width={band} height={H - T - B} fill={hover === i ? "rgba(36,67,200,0.05)" : "transparent"} />
                <path d={colPath(cx - bw - 1, y(d.income), bw, y(0) - y(d.income))} fill={C_IN} />
                <path d={colPath(cx + 1, y(d.spent), bw, y(0) - y(d.spent))} fill={C_OUT} />
                <text x={cx} y={H - 8} textAnchor="middle" fontSize={11} fill={INK2}>{shortMonth(d.month)}</text>
              </g>
            );
          })}
        </svg>
        {h && hover !== null && (
          <div className="cs-tip" style={{ left: `${((L + band * hover + band / 2) / W) * 100}%` }}>
            <strong>{shortMonth(h.month)}</strong>
            <span><i style={{ background: C_IN }} /> Entradas <b className="num">{formatBRL(h.income)}</b></span>
            <span><i style={{ background: C_OUT }} /> Gastos <b className="num">{formatBRL(h.spent)}</b></span>
            <span>Diferença <b className="num">{formatBRL(h.income - h.spent)}</b></span>
          </div>
        )}
      </div>
    </figure>
  );
}

/** Evolução do patrimônio: linha de 2px, ponto final rotulado, mira ao passar o mouse. */
export function NetWorthLine({ data }: { data: { month: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 220, L = 52, R = 70, T = 16, B = 28;
  const values = data.map((d) => d.value);
  const lo = Math.min(...values), hi = Math.max(...values);
  const pad = (hi - lo) * 0.25 || hi * 0.1;
  const min = Math.max(0, Math.floor((lo - pad) / 1000) * 1000);
  const max = Math.ceil((hi + pad) / 1000) * 1000;
  const x = (i: number) => L + ((W - L - R) * i) / Math.max(1, data.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - (v - min) / (max - min));
  const ticks = [0, 1 / 3, 2 / 3, 1].map((k) => min + k * (max - min));
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join("");
  const last = data.length - 1;

  return (
    <figure className="cs-chart">
      <div style={{ position: "relative" }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Patrimônio no fim de cada mês"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * W;
            setHover(Math.max(0, Math.min(last, Math.round(((px - L) / (W - L - R)) * last))));
          }}
          onMouseLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={INK2}>{compact(t)}</text>
            </g>
          ))}
          <path d={`${path}L${x(last)},${y(min)}L${x(0)},${y(min)}Z`} fill={C_IN} opacity={0.08} />
          <path d={path} fill="none" stroke={C_IN} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => (
            <text key={d.month} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill={INK2}>{shortMonth(d.month)}</text>
          ))}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke={INK2} strokeWidth={1} />}
          <circle cx={x(hover ?? last)} cy={y(data[hover ?? last].value)} r={5} fill={C_IN} stroke="#fff" strokeWidth={2} />
          <text x={x(last) + 10} y={y(data[last].value) + 4} fontSize={12} fontWeight={700} fill="#1c2230">
            {compact(data[last].value)}
          </text>
        </svg>
        {hover !== null && (
          <div className="cs-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
            <strong>{shortMonth(data[hover].month)}</strong>
            <span>Patrimônio <b className="num">{formatBRL(data[hover].value)}</b></span>
          </div>
        )}
      </div>
    </figure>
  );
}

/** Quanto cai em cada ano: uma coluna por ano de vencimento, valor no topo, dica com os títulos. */
export function MaturityColumns({ data }: { data: { label: string; value: number; items: { name: string; net: number; date: string }[] }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (!data.length) return <p className="mg-sub">Nenhum resgate pela frente.</p>;
  const W = 640, H = 220, L = 44, R = 8, T = 24, B = 28;
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [0, 0.5, 1].map((k) => k * max);
  const band = (W - L - R) / Math.max(data.length, 4);
  const bw = Math.min(24, band / 2);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const h = hover !== null ? data[hover] : null;

  return (
    <figure className="cs-chart">
      <div style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Valor líquido a resgatar por ano" onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={INK2}>{compact(t)}</text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = L + band * i + band / 2;
            return (
              <g key={d.label} onMouseEnter={() => setHover(i)}>
                <rect x={L + band * i} y={T} width={band} height={H - T - B} fill={hover === i ? "rgba(36,67,200,0.05)" : "transparent"} />
                <path d={colPath(cx - bw / 2, y(d.value), bw, y(0) - y(d.value))} fill={C_IN} />
                <text x={cx} y={y(d.value) - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1c2230">{compact(d.value)}</text>
                <text x={cx} y={H - 8} textAnchor="middle" fontSize={11} fill={INK2}>{d.label}</text>
              </g>
            );
          })}
        </svg>
        {h && hover !== null && (
          <div className="cs-tip" style={{ left: `${((L + band * hover + band / 2) / W) * 100}%` }}>
            <strong>{h.label}</strong>
            {h.items.map((it) => (
              <span key={it.name + it.date}>{it.name} <b className="num">{formatBRL(it.net)}</b></span>
            ))}
            {h.items.length > 1 && <span>Total <b className="num">{formatBRL(h.value)}</b></span>}
          </div>
        )}
      </div>
    </figure>
  );
}
