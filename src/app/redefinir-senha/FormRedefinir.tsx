"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Aviso, BotaoEnviar, CampoSenha, IlustracaoLinha } from "@/componentes/formulario";
import { EstadoErro, Spinner } from "@/componentes/estados";
import { aplicaSessao, destinoAposEntrar, redefinirSenha, validarTokenSenha } from "@/lib/api/conta";
import { redefinirSchema } from "@/lib/formularios/conta";

/** ESP-07 — Redefinir senha a partir do link do e-mail. */
export function FormRedefinir() {
  const router = useRouter();
  const qc = useQueryClient();
  const token = useSearchParams().get("token") ?? "";
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const validacao = useQuery({
    queryKey: ["conta", "reset-token", token],
    queryFn: () => validarTokenSenha(token),
    enabled: token.length > 0,
    retry: false,
  });
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(redefinirSchema), mode: "onBlur", defaultValues: { newPassword: "", confirmacao: "" } });

  const novaSenha = useWatch({ control, name: "newPassword" });

  const enviar = handleSubmit(async ({ newPassword }) => {
    setErroGeral(null);
    try {
      const { user } = await redefinirSenha(token, newPassword);
      aplicaSessao(qc, user);
      router.replace(destinoAposEntrar(user));
    } catch {
      setErroGeral("Não conseguimos salvar agora. Tente de novo; se o link tiver expirado, peça um novo.");
    }
  });

  if (token && validacao.isPending) return <Spinner rotulo="Conferindo o link…" />;
  if (validacao.isError) return <EstadoErro aoTentar={() => validacao.refetch()} />;

  if (!token || !validacao.data?.valid) {
    return (
      <section className="mt-10 text-center">
        <div className="flex justify-center">
          <IlustracaoLinha tipo="cadeado" />
        </div>
        <h1 className="mt-6 text-h1 font-extrabold">Este link expirou</h1>
        <p className="mx-auto mt-3 max-w-[320px] text-text-secondary">
          Por segurança, o link de recuperação vale por 30 minutos e só pode ser usado uma vez.
        </p>
        <Link
          href="/recuperar"
          className="mt-8 inline-flex min-h-13 w-full items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover"
        >
          Pedir novo link
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className="mt-10 flex justify-center">
        <IlustracaoLinha tipo="cadeado" />
      </div>
      <h1 className="mt-6 text-center text-h1 font-extrabold">Crie uma nova senha</h1>
      {validacao.data.email && <p className="mt-2 text-center text-text-secondary">Para {validacao.data.email}</p>}
      <form onSubmit={enviar} noValidate className="mt-8 grid gap-5">
        {/* Ajuda gerenciadores de senha a associar a nova senha à conta certa. */}
        <input type="email" name="email" autoComplete="username" value={validacao.data.email ?? ""} readOnly hidden />
        <CampoSenha
          rotulo="Nova senha"
          autoComplete="new-password"
          mostrarForca
          valor={novaSenha}
          ajuda="Mínimo 8 caracteres, com pelo menos 1 número."
          erro={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <CampoSenha
          rotulo="Confirmar senha"
          autoComplete="new-password"
          erro={errors.confirmacao?.message}
          {...register("confirmacao")}
        />
        {erroGeral && <Aviso>{erroGeral}</Aviso>}
        <BotaoEnviar enviando={isSubmitting} textoEnviando="Salvando…">
          Salvar nova senha
        </BotaoEnviar>
      </form>
    </section>
  );
}
