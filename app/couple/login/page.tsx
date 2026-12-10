"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, entrar } from "../lib/api";

/** Só volta para dentro do /couple: o login não serve para mandar para outro site. */
const destino = () => {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  return next.startsWith("/couple") && !next.startsWith("/couple/login") ? next : "/couple";
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);
  const router = useRouter();

  const submit = async () => {
    if (!email.trim() || !senha) return setErro("Preencha e-mail e senha.");
    setEntrando(true);
    setErro("");
    try {
      await entrar(email, senha);
      router.replace(destino());
    } catch (e) {
      setErro((e as Error).message);
      setSenha("");
      setEntrando(false);
    }
  };

  return (
    <div className="mg cs-login">
      <main className="mg-sheet cs-login-card">
        <p className="cs-couple">MoDan</p>
        <h1>Entrar</h1>
        <p className="mg-sub">O painel da Monique e do Daniel.</p>
        {!API_URL ? (
          <p className="cs-login-erro">A API do MoDan ainda não foi publicada. Por enquanto, o login funciona só no computador do Daniel.</p>
        ) : (
          <form className="cs-login-form" onSubmit={(e) => { e.preventDefault(); void submit(); }} noValidate>
            <label className="cs-login-field">
              E-mail
              <input className="mg-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />
            </label>
            <label className="cs-login-field">
              Senha
              <input className="mg-input" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
            </label>
            {erro && <p role="alert" className="cs-login-erro">{erro}</p>}
            <button type="submit" className="mg-btn cs-login-btn" disabled={entrando}>{entrando ? "Entrando…" : "Entrar"}</button>
          </form>
        )}
      </main>
    </div>
  );
}
