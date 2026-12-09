"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authConfigured, createSession, safeEqual, SESSION_COOKIE, SESSION_DAYS } from "@/lib/auth";

export type LoginState = { error?: string; user?: string };

/** Só volta para dentro do /management: impede usar o login para redirecionar a outro site. */
const safeNext = (next: unknown) =>
  typeof next === "string" && next.startsWith("/management") && !next.startsWith("/management/login") ? next : "/management";

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  if (!authConfigured()) return { error: "O login ainda não foi configurado no servidor." };

  const user = String(form.get("user") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const ok = safeEqual(user, process.env.MANAGEMENT_USER!) && safeEqual(password, process.env.MANAGEMENT_PASSWORD!);

  if (!ok) {
    // atraso fixo: deixa tentativa em massa lenta
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Usuário ou senha incorretos.", user };
  }

  (await cookies()).set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/management/login");
}
