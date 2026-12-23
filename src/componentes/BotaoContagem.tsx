"use client";

import { useEffect, useState } from "react";

/**
 * Botão que só reabilita depois de N segundos (CountdownButton, 01 §4).
 * O instante de liberação fica no sessionStorage para sobreviver a um refresh.
 */
export function BotaoContagem({
  chave,
  segundos = 60,
  aoClicar,
  iniciaLiberado = false,
  children,
}: {
  chave: string;
  segundos?: number;
  aoClicar: () => Promise<void>;
  /** true: começa clicável e só conta depois do primeiro clique. */
  iniciaLiberado?: boolean;
  children: React.ReactNode;
}) {
  const [restante, setRestante] = useState(iniciaLiberado ? 0 : segundos);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const salvo = Number(sessionStorage.getItem(chave));
    const libera = salvo > Date.now() ? salvo : iniciaLiberado ? Date.now() : Date.now() + segundos * 1000;
    if (libera > Date.now()) sessionStorage.setItem(chave, String(libera));
    const tique = () => setRestante(Math.max(0, Math.ceil((libera - Date.now()) / 1000)));
    tique();
    const t = setInterval(tique, 1000);
    return () => clearInterval(t);
  }, [chave, segundos, iniciaLiberado]);

  async function clicar() {
    setEnviando(true);
    try {
      await aoClicar();
      const libera = Date.now() + segundos * 1000;
      sessionStorage.setItem(chave, String(libera));
      setRestante(segundos);
    } finally {
      setEnviando(false);
    }
  }

  const mm = Math.floor(restante / 60);
  const ss = String(restante % 60).padStart(2, "0");
  return (
    <button
      type="button"
      onClick={clicar}
      disabled={restante > 0 || enviando}
      className="inline-flex min-h-13 w-full items-center justify-center rounded-md border border-border-strong font-semibold disabled:opacity-60"
    >
      {enviando ? "Enviando…" : restante > 0 ? `${children} em ${mm}:${ss}` : children}
    </button>
  );
}
