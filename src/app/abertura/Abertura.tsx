"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { meQuery } from "@/lib/api/conta";
import { COOKIE_ONBOARDING, leCookie } from "@/lib/cookies";

const MINIMO_MS = 600;
const MAXIMO_MS = 1500;

/**
 * ESP-01 — Splash: a barra avança pelas etapas reais (sessão 30% → /me 60% → pronto 100%),
 * fica no mínimo 600 ms e nunca passa de 1,5 s. Falha de rede segue como visitante.
 */
export function Abertura() {
  const router = useRouter();
  const qc = useQueryClient();
  const [progresso, setProgresso] = useState(10);

  useEffect(() => {
    let vivo = true;
    const inicio = Date.now();
    const vaiPara = (destino: string) => {
      const espera = Math.max(0, MINIMO_MS - (Date.now() - inicio));
      setTimeout(() => vivo && router.replace(destino), espera);
    };
    const limite = setTimeout(() => vivo && router.replace("/"), MAXIMO_MS);

    (async () => {
      setProgresso(30);
      if (!leCookie(COOKIE_ONBOARDING)) {
        setProgresso(100);
        clearTimeout(limite);
        return vaiPara("/bem-vindo");
      }
      let destino = "/";
      try {
        const me = await qc.fetchQuery(meQuery());
        setProgresso(60);
        if (me && !me.onboarding.genresChosen) destino = "/generos";
      } catch {
        /* sem rede: segue como visitante */
      }
      setProgresso(100);
      clearTimeout(limite);
      vaiPara(destino);
    })();

    return () => {
      vivo = false;
      clearTimeout(limite);
    };
  }, [qc, router]);

  return (
    <div
      className="absolute inset-x-[18%] bottom-[25%] h-1.5 rounded-full bg-border"
      role="progressbar"
      aria-label="Carregando a TRAMA"
      aria-valuenow={progresso}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-1.5 rounded-full bg-gradient-to-r from-brand to-brand-text transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${progresso}%` }}
      />
    </div>
  );
}
