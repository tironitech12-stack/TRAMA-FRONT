"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { Aviso, BotaoEnviar, CampoTexto, IlustracaoLinha } from "@/componentes/formulario";
import { BotaoContagem } from "@/componentes/BotaoContagem";
import { ApiError } from "@/lib/api/cliente";
import { pedirLinkSenha } from "@/lib/api/conta";
import { esqueciSchema, mascaraEmail } from "@/lib/formularios/conta";

/** ESP-05 (pedir link) e ESP-06 (e-mail enviado) — mesma rota, dois estados. */
export function FormRecuperar() {
  const inicial = useSearchParams().get("email") ?? "";
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(esqueciSchema), mode: "onBlur", defaultValues: { email: inicial } });

  const enviar = handleSubmit(async ({ email }) => {
    setErroGeral(null);
    try {
      await pedirLinkSenha(email);
      setEnviadoPara(email);
    } catch (e) {
      setErroGeral(
        e instanceof ApiError && e.status === 429
          ? "Aguarde 60 segundos para pedir outro link."
          : "Não conseguimos enviar agora. Verifique sua conexão e tente de novo.",
      );
    }
  });

  if (enviadoPara) {
    return (
      <section className="text-center">
        <div className="mt-10 flex justify-center">
          <IlustracaoLinha tipo="envelope-ok" />
        </div>
        <h1 className="mt-6 text-h1 font-extrabold" tabIndex={-1} ref={(h) => h?.focus()}>
          Confira seu e-mail
        </h1>
        <p className="mx-auto mt-3 max-w-[320px] text-[17px] leading-7 text-text-secondary">
          Se houver uma conta com <strong className="text-text">{mascaraEmail(enviadoPara)}</strong>, enviamos um link
          para criar uma nova senha. Ele vale por 30 minutos.
        </p>
        <div className="mt-8 grid gap-3">
          <a
            href="mailto:"
            className="inline-flex min-h-13 items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover md:hidden"
          >
            Abrir app de e-mail
          </a>
          <BotaoContagem chave={`trama:reenvio:${enviadoPara}`} aoClicar={() => pedirLinkSenha(enviadoPara)}>
            Reenviar link
          </BotaoContagem>
          <Link href="/entrar" className="flex min-h-11 items-center justify-center">
            Voltar para o login
          </Link>
        </div>
        <p className="mt-4 text-caption text-muted">Não achou? Olhe a caixa de spam.</p>
      </section>
    );
  }

  return (
    <section>
      <div className="mt-10 flex justify-center">
        <IlustracaoLinha tipo="envelope-chave" />
      </div>
      <h1 className="mt-6 text-center text-h1 font-extrabold">Esqueceu a senha?</h1>
      <p className="mx-auto mt-3 max-w-[320px] text-center text-[17px] leading-7 text-text-secondary">
        Informe o e-mail da sua conta para receber um link de recuperação.
      </p>
      <form onSubmit={enviar} noValidate className="mt-8 grid gap-6">
        <CampoTexto
          rotulo="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="mariana@email.com"
          Icone={Mail}
          erro={errors.email?.message}
          {...register("email")}
        />
        {erroGeral && <Aviso>{erroGeral}</Aviso>}
        <BotaoEnviar enviando={isSubmitting} textoEnviando="Enviando…">
          Enviar link de recuperação
        </BotaoEnviar>
        <Link href="/entrar" className="flex min-h-11 items-center justify-center text-[17px]">
          Voltar para o login
        </Link>
      </form>
    </section>
  );
}
