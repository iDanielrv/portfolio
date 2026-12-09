"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form
      action={action}
      className="mg-login-form"
      noValidate
      // a seção (#financeiro) não chega ao servidor: junta antes de enviar
      onSubmit={(e) => {
        const field = e.currentTarget.elements.namedItem("next") as HTMLInputElement;
        field.value = next + window.location.hash;
      }}
    >
      <input type="hidden" name="next" defaultValue={next} />
      <label className="mg-login-field">
        Usuário
        <input className="mg-input" name="user" defaultValue={state.user} autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus={!state.user} />
      </label>
      <label className="mg-login-field">
        Senha
        <input className="mg-input" name="password" type="password" autoComplete="current-password" required autoFocus={!!state.user} />
      </label>
      {state.error && (
        <p role="alert" className="mg-login-error">
          {state.error}
        </p>
      )}
      <button type="submit" className="mg-btn mg-login-btn" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
