import { Suspense } from "react";

/** Envolve conteúdo que lê params/searchParams (exigência do Cache Components). */
export function Aguarde({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="p-6 text-center text-muted">Carregando…</p>}>{children}</Suspense>;
}
