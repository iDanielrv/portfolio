"use client";

/**
 * Conversa com a modan-api. O token do login fica no localStorage deste navegador;
 * a API confere tudo de novo a cada chamada.
 */

// Em produção vem de NEXT_PUBLIC_MODAN_API_URL. Sem ela, só o localhost funciona.
export const API_URL =
  process.env.NEXT_PUBLIC_MODAN_API_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:5080" : "");

export type Who = "a" | "b";
export type Pessoa = { id: string; slug: Who; nome: string; email: string };
export type Sessao = { token: string; expiraEm: string; pessoa: Pessoa };

const KEY = "modan:sessao";

export function lerSessao(): Sessao | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Sessao | null;
    return s && new Date(s.expiraEm) > new Date() ? s : null;
  } catch {
    return null;
  }
}

export const salvarSessao = (s: Sessao) => localStorage.setItem(KEY, JSON.stringify(s));
export const sair = () => {
  localStorage.removeItem(KEY);
  window.location.href = "/couple/login";
};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Fetch com o token. 401 = sessão vencida ou inválida: volta para o login. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new ApiError(0, "A API do MoDan ainda não foi publicada.");
  const sessao = lerSessao();
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(sessao ? { Authorization: `Bearer ${sessao.token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, "Não foi possível falar com a API. Ela está rodando?");
  }
  if (res.status === 401 && sessao) {
    localStorage.removeItem(KEY);
    window.location.href = `/couple/login?next=${encodeURIComponent(location.pathname + location.hash)}`;
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { detail?: string; title?: string } | null;
    throw new ApiError(res.status, body?.detail ?? body?.title ?? "Algo deu errado. Tente de novo.");
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function entrar(email: string, senha: string): Promise<Sessao> {
  const s = await api<Sessao>("/auth/login", { method: "POST", body: JSON.stringify({ email, senha }) });
  salvarSessao(s);
  return s;
}
