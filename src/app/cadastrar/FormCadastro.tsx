"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Lock, Mail, User } from "lucide-react";
import { Aviso, BotaoEnviar, CaixaConsentimento, CampoSenha, CampoTexto } from "@/componentes/formulario";
import { BotoesSociais } from "@/componentes/BotoesSociais";
import { ApiError } from "@/lib/api/cliente";
import { aplicaSessao, cadastrar, VERSOES_LEGAIS } from "@/lib/api/conta";
import { cadastroSchema, dataBrParaIso, idadeEm } from "@/lib/formularios/conta";

/** Aplica a máscara dd/mm/aaaa enquanto digita. */
export function mascaraData(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
}

export function FormCadastro() {
  const router = useRouter();
  const qc = useQueryClient();
  const next = useSearchParams().get("next");
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cadastroSchema),
    mode: "onBlur",
    shouldFocusError: true,
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      birthDate: "",
      acceptTerms: false,
      marketingEmail: false,
      personalization: false,
    },
  });

  const senha = useWatch({ control, name: "password" });
  const iso = dataBrParaIso(useWatch({ control, name: "birthDate" }) ?? "");
  const menorDe18 = iso !== null && idadeEm(iso) < 18;

  const enviar = handleSubmit(async (d) => {
    setErroGeral(null);
    try {
      const { user } = await cadastrar({
        email: d.email,
        password: d.password,
        displayName: d.displayName,
        birthDate: dataBrParaIso(d.birthDate)!,
        acceptTerms: true,
        termsVersion: VERSOES_LEGAIS.termsVersion,
        privacyVersion: VERSOES_LEGAIS.privacyVersion,
        // Menor de 18 nunca consente marketing nem personalização (estudo legal §2.3).
        consents: { marketingEmail: !menorDe18 && d.marketingEmail, personalization: !menorDe18 && d.personalization },
      });
      aplicaSessao(qc, user);
      const sufixo = next ? `?next=${encodeURIComponent(next)}` : "";
      if (user.accountStatus === "pending_guardian" || user.ageBand !== "adult") router.replace(`/cadastrar/idade${sufixo}`);
      else router.replace(`/generos${sufixo}`);
    } catch (e) {
      if (e instanceof ApiError && e.code === "AGE_BELOW_MINIMUM") {
        // Nada do formulário é guardado.
        router.replace("/cadastrar/idade?motivo=abaixo-do-minimo");
        return;
      }
      if (e instanceof ApiError && e.status === 409) {
        setError("email", { message: "Este e-mail já tem conta." }, { shouldFocus: true });
        return;
      }
      if (e instanceof ApiError && e.status === 422 && e.fieldErrors) {
        for (const [campo, msgs] of Object.entries(e.fieldErrors))
          setError(campo as "email", { message: msgs[0] });
        return;
      }
      setErroGeral(
        e instanceof ApiError && e.status === 0
          ? "Sem conexão. Verifique sua internet e tente de novo."
          : "Não conseguimos criar sua conta agora. Tente de novo em instantes.",
      );
    }
  });

  const dataReg = register("birthDate");

  return (
    <>
      <h1 className="mt-8 text-h1 font-extrabold">Crie sua conta</h1>
      <p className="mt-1 text-text-secondary">Leva menos de um minuto.</p>

      <BotoesSociais next={next} aoErro={setErroGeral} className="mt-6" />

      <form onSubmit={enviar} noValidate className="mt-5 grid gap-5">
        <CampoTexto rotulo="Nome" autoComplete="name" Icone={User} erro={errors.displayName?.message} {...register("displayName")} />
        <CampoTexto
          rotulo="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          Icone={Mail}
          erro={errors.email?.message}
          {...register("email")}
        />
        {errors.email?.message === "Este e-mail já tem conta." && (
          <p className="-mt-3 text-caption">
            <Link href="/entrar" className="font-semibold text-brand-text underline">
              Entrar com este e-mail
            </Link>
          </p>
        )}
        <CampoSenha
          rotulo="Senha"
          autoComplete="new-password"
          Icone={Lock}
          mostrarForca
          valor={senha}
          ajuda="Mínimo 8 caracteres, com pelo menos 1 número."
          erro={errors.password?.message}
          {...register("password")}
        />
        <CampoTexto
          rotulo="Data de nascimento"
          inputMode="numeric"
          autoComplete="bday"
          placeholder="dd/mm/aaaa"
          Icone={CalendarDays}
          erro={errors.birthDate?.message}
          ajuda={
            <>
              Usamos para proteger menores e respeitar a classificação indicativa.{" "}
              <Link href="/conta/termos#idade" target="_blank" className="underline">
                Por que pedimos?
              </Link>
            </>
          }
          {...dataReg}
          onChange={(e) => {
            setValue("birthDate", mascaraData(e.target.value));
          }}
        />

        <CaixaConsentimento erro={errors.acceptTerms?.message} {...register("acceptTerms")}>
          Li e aceito os{" "}
          <Link href="/conta/termos" target="_blank" className="font-semibold text-text underline">
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link href="/conta/termos#privacidade" target="_blank" className="font-semibold text-text underline">
            Política de privacidade
          </Link>
          .
        </CaixaConsentimento>

        {!menorDe18 && (
          <fieldset className="grid gap-1 rounded-md border border-border p-3">
            <legend className="px-1 text-caption font-semibold text-text-secondary">Opcional</legend>
            <CaixaConsentimento {...register("marketingEmail")}>Quero receber novidades por e-mail.</CaixaConsentimento>
            <CaixaConsentimento {...register("personalization")}>
              Personalizar recomendações com base no que assisto.
            </CaixaConsentimento>
          </fieldset>
        )}

        {erroGeral && <Aviso>{erroGeral}</Aviso>}
        <BotaoEnviar enviando={isSubmitting} textoEnviando="Criando conta…">
          Criar conta
        </BotaoEnviar>
      </form>

      <p className="mt-6 text-center text-text-secondary">
        Já tem conta?{" "}
        <Link href={`/entrar${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-text underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
