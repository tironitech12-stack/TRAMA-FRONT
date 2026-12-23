import type { ConsentChoices } from "@/lib/contratos/conta";
import { COOKIE_CONSENT, gravaCookie, leCookie } from "./cookies";
import { VERSOES_LEGAIS, registrarConsentimento } from "./api/conta";

/**
 * Consentimento de cookies (ESP-22, 02 §9.5 consentStore).
 * Gate: nenhum script não essencial (analytics, pixels, replays) carrega antes de
 * `consentimentoAtual()` devolver a categoria liberada. Escolha vale até mudar a versão
 * da política ou por 12 meses.
 */

export type Consentimento = ConsentChoices & { v: string; ts: number };

const DOZE_MESES = 365 * 86400 * 1000;
const EVENTO = "trama:consentimento";
const EVENTO_ABRIR = "trama:abrir-cookies";

export function consentimentoAtual(): Consentimento | null {
  const bruto = leCookie(COOKIE_CONSENT);
  if (!bruto) return null;
  try {
    const c = JSON.parse(bruto) as Consentimento;
    if (c.v !== VERSOES_LEGAIS.cookiesVersion || Date.now() - c.ts > DOZE_MESES) return null;
    return c;
  } catch {
    return null;
  }
}

function idDoDispositivo() {
  let id = localStorage.getItem("trama:device");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("trama:device", id);
  }
  return id;
}

/** Grava localmente na hora; o envio ao backend é melhor esforço e repetido na próxima carga se falhar. */
export function salvaConsentimento(escolhas: ConsentChoices) {
  const c: Consentimento = { ...escolhas, v: VERSOES_LEGAIS.cookiesVersion, ts: Date.now() };
  gravaCookie(COOKIE_CONSENT, JSON.stringify(c));
  localStorage.setItem("trama:consent:pendente", "1");
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: c }));
  void sincronizaConsentimento();
}

export async function sincronizaConsentimento() {
  const c = consentimentoAtual();
  if (!c || !localStorage.getItem("trama:consent:pendente")) return;
  try {
    await registrarConsentimento({
      deviceId: idDoDispositivo(),
      policyVersion: c.v,
      choices: { analytics: c.analytics, personalization: c.personalization, marketing: c.marketing },
    });
    localStorage.removeItem("trama:consent:pendente");
  } catch {
    /* fica pendente; reenviado na próxima carga */
  }
}

export const aoMudarConsentimento = (fn: () => void) => {
  window.addEventListener(EVENTO, fn);
  return () => window.removeEventListener(EVENTO, fn);
};

/** Reabre o painel de preferências (rodapé "Gerenciar cookies", Configurações › Privacidade). */
export const abrirPreferenciasCookies = () => window.dispatchEvent(new Event(EVENTO_ABRIR));
export const aoPedirPreferencias = (fn: () => void) => {
  window.addEventListener(EVENTO_ABRIR, fn);
  return () => window.removeEventListener(EVENTO_ABRIR, fn);
};
