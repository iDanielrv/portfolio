"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, confirmarApp, login, verificarCodigo, type EtapaLogin } from "../lib/api";

/** Só volta para dentro do /couple: o login não serve para mandar para outro site. */
const destino = () => {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  return next.startsWith("/couple") && !next.startsWith("/couple/login") ? next : "/couple";
};

type Tela =
  | { nome: "senha" }
  | { nome: "configurar"; etapa: EtapaLogin }
  | { nome: "codigo"; etapa: EtapaLogin }
  | { nome: "recuperacao"; codigos: string[] };

/**
 * Login em duas etapas: e-mail e senha, depois o código do app autenticador.
 * No primeiro acesso a pessoa liga o app (QR code) e guarda os códigos de recuperação.
 */
export default function LoginPage() {
  const router = useRouter();
  const [tela, setTela] = useState<Tela>({ nome: "senha" });
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (fn: () => Promise<void>) => {
    setEnviando(true);
    setErro("");
    try {
      await fn();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const recomecar = (mensagem = "") => {
    setTela({ nome: "senha" });
    setErro(mensagem);
  };

  const largo = tela.nome === "configurar" || tela.nome === "recuperacao";

  return (
    <div className="mg cs-login">
      <main className={`mg-sheet cs-login-card ${largo ? "cs-login-card--largo" : ""}`}>
        <p className="cs-couple">MoDan</p>
        {!API_URL ? (
          <>
            <h1>Entrar</h1>
            <p className="cs-login-erro">A API do MoDan ainda não foi publicada. Por enquanto, o login funciona só no computador do Daniel.</p>
          </>
        ) : tela.nome === "senha" ? (
          <EtapaSenha erro={erro} enviando={enviando} onEnviar={(email, senha) => enviar(async () => {
            const etapa = await login(email, senha);
            setTela(etapa.etapa === "configurar" ? { nome: "configurar", etapa } : { nome: "codigo", etapa });
          })} />
        ) : tela.nome === "configurar" ? (
          <EtapaConfigurar etapa={tela.etapa} erro={erro} enviando={enviando} onVoltar={() => recomecar()}
            onEnviar={(codigo) => enviar(async () => {
              const codigos = await confirmarApp(tela.etapa.desafio, codigo);
              setTela({ nome: "recuperacao", codigos });
            })} />
        ) : tela.nome === "codigo" ? (
          <EtapaCodigo erro={erro} enviando={enviando} onVoltar={() => recomecar()}
            onEnviar={(codigo) => enviar(async () => {
              await verificarCodigo(tela.etapa.desafio, codigo);
              router.replace(destino());
            })} />
        ) : (
          <EtapaRecuperacao codigos={tela.codigos} onContinuar={() => router.replace(destino())} />
        )}
      </main>
    </div>
  );
}

function EtapaSenha({ erro, enviando, onEnviar }: { erro: string; enviando: boolean; onEnviar: (email: string, senha: string) => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [aviso, setAviso] = useState("");

  return (
    <>
      <h1>Entrar</h1>
      <p className="mg-sub">O painel da Monique e do Daniel.</p>
      <form className="cs-login-form" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (!email.trim() || !senha) return setAviso("Preencha e-mail e senha.");
        setAviso("");
        onEnviar(email, senha);
      }}>
        <label className="cs-login-field">
          E-mail
          <input className="mg-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />
        </label>
        <label className="cs-login-field">
          Senha
          <input className="mg-input" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
        </label>
        {(aviso || erro) && <p role="alert" className="cs-login-erro">{aviso || erro}</p>}
        <button type="submit" className="mg-btn cs-login-btn" disabled={enviando}>{enviando ? "Conferindo…" : "Continuar"}</button>
      </form>
    </>
  );
}

/** Campo do código de 6 dígitos: só números, e envia sozinho quando completa. */
function CampoCodigo({ onCompleto, disabled }: { onCompleto: (codigo: string) => void; disabled: boolean }) {
  const [codigo, setCodigo] = useState("");
  return (
    <label className="cs-login-field">
      Código de 6 dígitos
      <input
        className="mg-input cs-codigo num"
        value={codigo}
        onChange={(e) => {
          const so = e.target.value.replace(/\D/g, "").slice(0, 6);
          setCodigo(so);
          if (so.length === 6 && !disabled) onCompleto(so);
        }}
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        maxLength={6}
        autoFocus
        name="codigo"
      />
    </label>
  );
}

function EtapaConfigurar({ etapa, erro, enviando, onEnviar, onVoltar }: {
  etapa: EtapaLogin; erro: string; enviando: boolean; onEnviar: (codigo: string) => void; onVoltar: () => void;
}) {
  const cfg = etapa.configuracao!;
  const [codigo, setCodigo] = useState("");
  return (
    <>
      <h1>Proteja sua conta</h1>
      <p className="mg-sub">É o primeiro acesso: ligue um app autenticador no celular. Daqui em diante, o MoDan pede o código dele a cada login.</p>

      <ol className="cs-2fa-passos">
        <li>Instale um app autenticador: Google Authenticator, Microsoft Authenticator ou Authy.</li>
        <li>No app, toque em <b>adicionar</b> e leia este QR code.</li>
      </ol>
      <div className="cs-2fa-qr">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URI gerado pela API */}
        <img src={cfg.qrCode} alt="QR code para ligar o app autenticador ao MoDan" width={200} height={200} />
      </div>
      <details className="cs-2fa-chave">
        <summary>Não consegue ler? Digite a chave no app</summary>
        <p className="num" aria-label="Chave do app autenticador">{cfg.segredo}</p>
        <p className="mg-sub">Tipo: baseado em tempo. Conta: MoDan.</p>
      </details>

      <form className="cs-login-form" noValidate onSubmit={(e) => { e.preventDefault(); if (codigo.length === 6) onEnviar(codigo); }}>
        <p className="cs-2fa-passo3">3. Digite o código que o app mostra agora.</p>
        <CampoCodigo disabled={enviando} onCompleto={(c) => { setCodigo(c); onEnviar(c); }} />
        {erro && <p role="alert" className="cs-login-erro">{erro}</p>}
        <button type="submit" className="mg-btn cs-login-btn" disabled={enviando}>{enviando ? "Conferindo…" : "Ativar e entrar"}</button>
        <button type="button" className="mg-link cs-2fa-voltar" onClick={onVoltar}>Voltar</button>
      </form>
    </>
  );
}

function EtapaCodigo({ erro, enviando, onEnviar, onVoltar }: { erro: string; enviando: boolean; onEnviar: (codigo: string) => void; onVoltar: () => void }) {
  const [recuperacao, setRecuperacao] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [texto, setTexto] = useState("");

  return (
    <>
      <h1>{recuperacao ? "Código de recuperação" : "Código do app"}</h1>
      <p className="mg-sub">
        {recuperacao
          ? "Digite um dos códigos que você guardou quando ligou o app. Cada um vale uma vez."
          : "Abra o app autenticador no celular e digite o código do MoDan."}
      </p>
      <form className="cs-login-form" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (recuperacao ? texto.trim() : codigo.length === 6) onEnviar(recuperacao ? texto.trim() : codigo);
      }}>
        {recuperacao ? (
          <label className="cs-login-field">
            Código de recuperação
            <input className="mg-input cs-codigo num" value={texto} onChange={(e) => setTexto(e.target.value.toUpperCase())} placeholder="XXXXX-XXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={11} autoFocus />
          </label>
        ) : (
          <CampoCodigo key="app" disabled={enviando} onCompleto={(c) => { setCodigo(c); onEnviar(c); }} />
        )}
        {erro && <p role="alert" className="cs-login-erro">{erro}</p>}
        <button type="submit" className="mg-btn cs-login-btn" disabled={enviando}>{enviando ? "Conferindo…" : "Entrar"}</button>
        <button type="button" className="mg-link cs-2fa-voltar" onClick={() => setRecuperacao((r) => !r)}>
          {recuperacao ? "Usar o código do app" : "Perdi o celular: usar um código de recuperação"}
        </button>
        <button type="button" className="mg-link cs-2fa-voltar" onClick={onVoltar}>Voltar</button>
      </form>
    </>
  );
}

function EtapaRecuperacao({ codigos, onContinuar }: { codigos: string[]; onContinuar: () => void }) {
  const [guardei, setGuardei] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const texto = `MoDan: códigos de recuperação\nCada um entra uma vez no lugar do app autenticador.\n\n${codigos.join("\n")}\n`;

  const baixar = () => {
    const url = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "modan-codigos-de-recuperacao.txt" });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <h1>Guarde seus códigos de recuperação</h1>
      <p className="mg-sub">App ligado. Se você perder o celular, cada código abaixo entra uma vez no lugar do app. Eles não aparecem de novo: guarde num lugar seguro, fora do celular.</p>
      <ul className="cs-2fa-codigos num" aria-label="Códigos de recuperação">
        {codigos.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <div className="cs-2fa-acoes">
        <button type="button" className="mg-link" onClick={() => void navigator.clipboard.writeText(texto).then(() => setCopiado(true))}>
          {copiado ? "Copiados" : "Copiar"}
        </button>
        <button type="button" className="mg-link" onClick={baixar}>Baixar .txt</button>
      </div>
      <label className="mg-repeat cs-2fa-guardei">
        <input type="checkbox" checked={guardei} onChange={(e) => setGuardei(e.target.checked)} /> Guardei os códigos num lugar seguro
      </label>
      <button type="button" className="mg-btn cs-login-btn" disabled={!guardei} onClick={onContinuar}>Continuar</button>
    </>
  );
}
