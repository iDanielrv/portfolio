"use client";

import { limparCache } from "./cache";

/**
 * Conversa com a modan-api. O token do login fica no localStorage deste navegador;
 * a API confere tudo de novo a cada chamada.
 */

// Em produção vem de NEXT_PUBLIC_MODAN_API_URL. Sem ela, só o localhost funciona.
export const API_URL =
  process.env.NEXT_PUBLIC_MODAN_API_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:5080" : "");

export type Who = "a" | "b";
export type Pessoa = { id: string; slug: Who; nome: string; email: string };
export type Sessao = { token: string; expiraEm: string; pessoa: Pessoa; codigosRestantes?: number };

const KEY = "modan:sessao";

// A sessão é lida do localStorage uma vez e guardada aqui; quem usa (useSessao) é
// avisado quando ela muda: login, sair, 401 ou outra aba.
let lidoRaw: string | null | undefined;
let lida: Sessao | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export function lerSessao(): Sessao | null {
  const raw = localStorage.getItem(KEY);
  if (raw !== lidoRaw) {
    lidoRaw = raw;
    try {
      lida = JSON.parse(raw ?? "null") as Sessao | null;
    } catch {
      lida = null;
    }
  }
  return lida && new Date(lida.expiraEm) > new Date() ? lida : null;
}

export function assinarSessao(fn: () => void) {
  ouvintes.add(fn);
  const outraAba = (e: StorageEvent) => e.key === KEY && fn();
  window.addEventListener("storage", outraAba);
  return () => {
    ouvintes.delete(fn);
    window.removeEventListener("storage", outraAba);
  };
}

export const salvarSessao = (s: Sessao) => {
  localStorage.setItem(KEY, JSON.stringify(s));
  avisar();
};
/** Apaga a sessão; o useSessao de quem estiver na tela leva para o login. */
export const sair = () => {
  localStorage.removeItem(KEY);
  limparCache();
  avisar();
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
    sair();
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { detail?: string; title?: string } | null;
    throw new ApiError(res.status, body?.detail ?? body?.title ?? "Algo deu errado. Tente de novo.");
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** 1ª etapa do login. A senha certa ainda não entra: devolve o que falta. */
export type EtapaLogin = {
  etapa: "configurar" | "codigo";
  desafio: string;
  expiraEm: string;
  configuracao: { segredo: string; otpauthUri: string; qrCode: string } | null;
};

export const login = (email: string, senha: string) =>
  api<EtapaLogin>("/auth/login", { method: "POST", body: JSON.stringify({ email, senha }) });

/** Primeiro login: o primeiro código do app liga os dois fatores. Já salva a sessão. */
export async function confirmarApp(desafio: string, codigo: string): Promise<string[]> {
  const r = await api<{ sessao: Sessao; codigosRecuperacao: string[] }>("/auth/2fa/confirmar", {
    method: "POST",
    body: JSON.stringify({ desafio, codigo }),
  });
  salvarSessao(r.sessao);
  return r.codigosRecuperacao;
}

/** Login de todo dia: código do app ou de recuperação. Salva a sessão. */
export async function verificarCodigo(desafio: string, codigo: string): Promise<Sessao> {
  const s = await api<Sessao>("/auth/2fa/verificar", { method: "POST", body: JSON.stringify({ desafio, codigo }) });
  salvarSessao(s);
  return s;
}
