/**
 * Datas e dinheiro no fuso e no formato de quem usa o painel.
 *
 * `new Date().toISOString()` dá a data em UTC: no Brasil, depois das 21h,
 * "hoje" já virava amanhã. Aqui a data sai do relógio local.
 */
export function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** "2026-12-09" → Date à meia-noite local (sem o desvio de fuso do parse ISO). */
export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = {}): string {
  return fromISO(iso).toLocaleDateString("pt-BR", opts);
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Lê um valor digitado do jeito brasileiro: "1.234,56", "1234,56", "1234.56",
 * "R$ 50". Antes, "1.234,56" virava 1,234.
 */
export function parseBRL(input: string): number | null {
  let s = input.replace(/[^\d.,-]/g, "");
  if (!s) return null;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}
