"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IlustracaoLinha } from "@/componentes/formulario";
import { BotaoContagem } from "@/componentes/BotaoContagem";
import { EstadoErro, Spinner } from "@/componentes/estados";
import { ApiError } from "@/lib/api/cliente";
import { aplicaSessao, caminhoSeguro, meQuery, reenviarVerificacao, verificarEmail } from "@/lib/api/conta";

type Estado = "carregando" | "ok" | "expirado" | "offline";

const classePrimario =
  "inline-flex min-h-13 w-full items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover";

/** ESP-25 — Verificar e-mail: roda uma vez ao abrir; o token nunca aparece na tela. */
export function Verificar() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const next = caminhoSeguro(params.get("next")) ?? "/";
  const qc = useQueryClient();
  const me = useQuery(meQuery());
  const [estado, setEstado] = useState<Estado>(token ? "carregando" : "expirado");
  const [tentativa, setTentativa] = useState(0);
  const feito = useRef(-1);

  useEffect(() => {
    if (!token || feito.current === tentativa) return;
    feito.current = tentativa;
    verificarEmail(token)
      .then((u) => {
        if (me.data) aplicaSessao(qc, u);
        setEstado("ok");
      })
      .catch((e) => setEstado(e instanceof ApiError && e.status === 0 ? "offline" : "expirado"));
  }, [token, tentativa, qc, me.data]);

  if (estado === "carregando") return <Spinner rotulo="Confirmando seu e-mail…" />;
  if (estado === "offline")
    return (
      <EstadoErro
        aoTentar={() => {
          setEstado("carregando");
          setTentativa((t) => t + 1);
        }}
      />
    );

  return (
    <section className="mt-10 text-center">
      <div className="flex justify-center">
        <IlustracaoLinha tipo={estado === "ok" ? "envelope-ok" : "cadeado"} />
      </div>
      <h1 className="mt-6 text-h1 font-extrabold" tabIndex={-1} ref={(h) => h?.focus()}>
        {estado === "ok" ? "E-mail confirmado!" : "Este link expirou"}
      </h1>
      <p className="mx-auto mt-3 max-w-[320px] text-text-secondary">
        {estado === "ok"
          ? "Tudo certo. Agora você pode comentar, comprar episódios e receber avisos."
          : "Por segurança, o link de confirmação vale por pouco tempo. Peça um novo para continuar."}
      </p>
      <div className="mt-8 grid gap-3">
        {estado === "ok" ? (
          <Link href={next} className={classePrimario}>
            Continuar
          </Link>
        ) : me.data ? (
          <BotaoContagem chave="trama:reenvio-verificacao" iniciaLiberado aoClicar={reenviarVerificacao}>
            Enviar novo link
          </BotaoContagem>
        ) : (
          <Link href="/entrar?next=%2Fconta" className={classePrimario}>
            Entrar
          </Link>
        )}
      </div>
    </section>
  );
}
