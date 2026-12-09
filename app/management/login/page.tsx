import type { Metadata } from "next";
import "../management.css";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar — Painel de Gestão" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mg mg-login">
      <main className="mg-sheet mg-login-card">
        <h1>Painel de Gestão</h1>
        <p className="mg-sub">Entre para ver o painel.</p>
        <LoginForm next={next ?? "/management"} />
      </main>
    </div>
  );
}
