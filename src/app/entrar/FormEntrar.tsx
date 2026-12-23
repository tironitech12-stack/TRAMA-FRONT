"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, Mail } from "lucide-react";
import { Aviso, BotaoEnviar, CampoSenha, CampoTexto } from "@/componentes/formulario";
import { BotoesSociais } from "@/componentes/BotoesSociais";
import { ApiError } from "@/lib/api/cliente";
import { aplicaSessao, destinoAposEntrar, entrar } from "@/lib/api/conta";
import { loginSchema } from "@/lib/formularios/conta";

export function mensagemDeErroDeEntrada(e: unknown) {
  if (e instanceof ApiError) {
    if (e.status === 401) return "E-mail ou senha não conferem. Confira e tente de novo.";
    if (e.status === 429) return "Muitas tentativas. Aguarde 1 minuto e tente de novo.";
    if (e.status === 0) return "Sem conexão. Verifique sua internet e tente de novo.";
  }
  return "Não conseguimos entrar agora. Tente de novo em instantes.";
}

export function FormEntrar() {
  const router = useRouter();
  const qc = useQueryClient();
  const next = useSearchParams().get("next");
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), mode: "onBlur", defaultValues: { email: "", password: "" } });

  const enviar = handleSubmit(async (dados) => {
    setErroGeral(null);
    try {
      const { user } = await entrar(dados);
      aplicaSessao(qc, user);
      router.replace(destinoAposEntrar(user, next));
    } catch (e) {
      setErroGeral(mensagemDeErroDeEntrada(e));
    }
  });

  const emailDigitado = useWatch({ control, name: "email" });

  return (
    <>
      <h1 className="mt-8 text-h1 font-extrabold">Que bom te ver de novo</h1>
      <p className="mt-1 text-text-secondary">Entre para continuar suas novelas.</p>

      <BotoesSociais next={next} aoErro={setErroGeral} className="mt-6" />

      <form onSubmit={enviar} noValidate className="mt-5 grid gap-5">
        <CampoTexto
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="mariana@email.com"
          Icone={Mail}
          erro={errors.email?.message}
          {...register("email", { onChange: () => setErroGeral(null) })}
        />
        <div>
          <CampoSenha
            rotulo="Senha"
            autoComplete="current-password"
            Icone={Lock}
            erro={errors.password?.message}
            {...register("password", { onChange: () => setErroGeral(null) })}
          />
          <div className="mt-1 flex justify-end">
            <Link
              href={`/recuperar${emailDigitado ? `?email=${encodeURIComponent(getValues("email"))}` : ""}`}
              className="flex min-h-11 items-center text-[15px] font-semibold text-brand-text"
            >
              Esqueceu a senha?
            </Link>
          </div>
        </div>
        {erroGeral && <Aviso>{erroGeral}</Aviso>}
        <BotaoEnviar enviando={isSubmitting} textoEnviando="Entrando…">
          Entrar
        </BotaoEnviar>
      </form>

      <p className="mt-6 text-center text-text-secondary">
        Não tem conta?{" "}
        <Link href={`/cadastrar${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-text underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}

