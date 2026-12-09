/**
 * Sessão do /management: cookie assinado com HMAC-SHA256, sem banco.
 *
 * O cookie guarda só a data de expiração e a assinatura. Sem o AUTH_SECRET
 * ninguém consegue fabricar um cookie válido. Quando a API própria existir,
 * troca-se isto pela sessão dela.
 *
 * Variáveis de ambiente (Vercel e .env.local):
 *   MANAGEMENT_USER, MANAGEMENT_PASSWORD, AUTH_SECRET (texto longo e aleatório)
 */
export const SESSION_COOKIE = "mg_session";
export const SESSION_DAYS = 30;

const enc = new TextEncoder();

async function hmac(data: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Buffer.from(sig).toString("base64url");
}

/** Comparação em tempo constante, para não vazar quantos caracteres batem. */
export function safeEqual(a: string, b: string) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function authConfigured() {
  return !!(process.env.MANAGEMENT_USER && process.env.MANAGEMENT_PASSWORD && process.env.AUTH_SECRET);
}

export async function createSession() {
  const exp = Date.now() + SESSION_DAYS * 86400_000;
  return `${exp}.${await hmac(String(exp), process.env.AUTH_SECRET!)}`;
}

export async function verifySession(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(exp, secret));
}
