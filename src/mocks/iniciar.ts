/**
 * Liga o MSW no navegador uma única vez, sob demanda (primeira chamada à API).
 * Desligado com NEXT_PUBLIC_API_MOCKING=off — aí as chamadas vão para NEXT_PUBLIC_API_URL.
 */

export const mocksLigados = process.env.NEXT_PUBLIC_API_MOCKING !== "off";

let iniciando: Promise<unknown> | null = null;

export function iniciarMocks() {
  if (!mocksLigados || typeof window === "undefined") return Promise.resolve();
  iniciando ??= import("./navegador").then(({ worker }) =>
    worker.start({ onUnhandledFrame: "bypass", quiet: true }),
  );
  return iniciando;
}
