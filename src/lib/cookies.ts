/** Cookies first-party não sensíveis lidos no cliente e no proxy. */

export const COOKIE_ONBOARDING = "trama_seen_onboarding";
export const COOKIE_CONSENT = "trama_consent";

export function leCookie(nome: string): string | null {
  if (typeof document === "undefined") return null;
  const par = document.cookie.split("; ").find((c) => c.startsWith(`${nome}=`));
  return par ? decodeURIComponent(par.slice(nome.length + 1)) : null;
}

export function gravaCookie(nome: string, valor: string, dias = 365) {
  if (typeof document === "undefined") return;
  const seguro = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${nome}=${encodeURIComponent(valor)}; Path=/; Max-Age=${dias * 86400}; SameSite=Lax${seguro}`;
}
