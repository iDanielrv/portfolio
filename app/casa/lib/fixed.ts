/**
 * Renda fixa prefixada: a taxa fica travada no dia da aplicação,
 * então o valor no vencimento sai só de valor, taxa e datas.
 *
 * Convenção do mercado brasileiro: taxa ao ano sobre 252 dias úteis.
 * Dias úteis aqui descontam fins de semana e feriados nacionais
 * (inclusive Carnaval, Sexta-feira Santa e Corpus Christi).
 */
import { fromISO, todayISO } from "@/app/management/lib/format";

export const FIXED_KINDS = ["Tesouro Prefixado", "CDB", "LCI", "LCA", "LC", "Debênture"] as const;
export type FixedKind = (typeof FIXED_KINDS)[number];
/** LCI e LCA são isentas de IR para pessoa física. */
export const isExempt = (k: FixedKind) => k === "LCI" || k === "LCA";

export type FixedIncome = {
  id: string;
  name: string;
  kind: FixedKind;
  issuer?: string;
  who: "a" | "b";
  invested: number;
  /** taxa ao ano, em %: 13,5 → 13.5 */
  rate: number;
  start: string;
  maturity: string;
  reserveId?: string;
  redeemed?: boolean;
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

const holidayCache = new Map<number, Set<string>>();
function holidays(y: number) {
  let set = holidayCache.get(y);
  if (set) return set;
  const e = easter(y);
  const rel = (n: number) => iso(new Date(e.getFullYear(), e.getMonth(), e.getDate() + n));
  set = new Set([
    `${y}-01-01`, rel(-48), rel(-47), rel(-2), `${y}-04-21`, `${y}-05-01`, rel(60),
    `${y}-09-07`, `${y}-10-12`, `${y}-11-02`, `${y}-11-15`, `${y}-12-25`,
    ...(y >= 2024 ? [`${y}-11-20`] : []),
  ]);
  holidayCache.set(y, set);
  return set;
}

/** Dias úteis de `from` (incluso) até `to` (excluso). */
export function businessDays(from: string, to: string) {
  const d = fromISO(from), end = fromISO(to);
  let n = 0;
  while (d < end) {
    const w = d.getDay();
    if (w !== 0 && w !== 6 && !holidays(d.getFullYear()).has(iso(d))) n++;
    d.setDate(d.getDate() + 1);
  }
  return n;
}

export const calendarDays = (from: string, to: string) => Math.round((fromISO(to).getTime() - fromISO(from).getTime()) / 86400000);

/** Tabela regressiva do IR, pelo tempo total da aplicação em dias corridos. */
export function irRate(days: number) {
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.2;
  if (days <= 720) return 0.175;
  return 0.15;
}

export function project(f: FixedIncome, today = todayISO()) {
  const factor = (to: string) => (1 + f.rate / 100) ** (businessDays(f.start, to) / 252);
  const gross = f.invested * factor(f.maturity);
  const totalDays = calendarDays(f.start, f.maturity);
  const ir = isExempt(f.kind) ? 0 : irRate(totalDays);
  const tax = (gross - f.invested) * ir;
  const net = gross - tax;
  const until = today < f.maturity ? today : f.maturity;
  const now = today <= f.start ? f.invested : f.invested * factor(until);
  return {
    gross,
    tax,
    ir,
    net,
    gain: net - f.invested,
    now,
    matured: today >= f.maturity,
    daysLeft: Math.max(0, calendarDays(today, f.maturity)),
    progress: Math.min(1, Math.max(0, calendarDays(f.start, today) / totalDays)),
    /** rendimento líquido equivalente ao ano, para comparar aplicações */
    netYear: ((net / f.invested) ** (365 / totalDays) - 1) * 100,
  };
}

export function timeLeft(days: number) {
  if (days <= 0) return "venceu";
  if (days < 45) return `faltam ${days} dias`;
  const months = Math.round(days / 30.44);
  if (months < 12) return `faltam ${months} meses`;
  const y = Math.floor(months / 12), m = months % 12;
  return `faltam ${y} ${y === 1 ? "ano" : "anos"}${m ? ` e ${m} ${m === 1 ? "mês" : "meses"}` : ""}`;
}

export function seedFixed(year: number): FixedIncome[] {
  return [
    { id: "f1", name: "Tesouro Prefixado 2029", kind: "Tesouro Prefixado", who: "a", invested: 5000, rate: 14.2, start: `${year - 1}-03-10`, maturity: "2029-01-01" },
    { id: "f2", name: "LCI 2 anos", kind: "LCI", issuer: "Banco A", who: "b", invested: 4000, rate: 11.8, start: `${year - 1}-06-16`, maturity: `${year + 1}-06-15`, reserveId: "r2" },
    { id: "f3", name: "CDB prefixado", kind: "CDB", issuer: "Banco B", who: "a", invested: 6000, rate: 13.1, start: `${year}-02-03`, maturity: `${year + 2}-02-03` },
    { id: "f4", name: "Tesouro Prefixado 2031", kind: "Tesouro Prefixado", who: "b", invested: 3000, rate: 13.6, start: `${year}-08-20`, maturity: "2031-01-01" },
    { id: "f5", name: "CDB 1 ano", kind: "CDB", issuer: "Banco B", who: "a", invested: 2000, rate: 12.5, start: `${year - 1}-11-05`, maturity: `${year}-11-05` },
  ];
}
