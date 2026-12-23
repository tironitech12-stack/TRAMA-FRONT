"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { EyeOff, Lock, MessageCircle, ShieldCheck, ShoppingBag } from "lucide-react";
import { Aviso, BotaoEnviar, CampoTexto, IlustracaoLinha } from "@/componentes/formulario";
import { BotaoContagem } from "@/componentes/BotaoContagem";
import { Spinner } from "@/componentes/estados";
import { ApiError } from "@/lib/api/cliente";
import { configQuery } from "@/lib/api/catalogo";
import { caminhoSeguro, convidarResponsavel, meQuery } from "@/lib/api/conta";
import { mascaraEmail } from "@/lib/formularios/conta";

const classePrimario =
  "inline-flex min-h-13 w-full items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover";

/**
 * ESP-23 — Resultado da política de idade. Nenhuma idade fica fixa aqui: minAge e
 * guardianFlowEnabled vêm de GET /config; o estado vem do cadastro (Me.ageBand/accountStatus).
 * TODO(backend): estado (d) aferição adicional (ageAssurance.required) quando houver provedor.
 */
export function Idade() {
  const params = useSearchParams();
  const config = useQuery(configQuery());
  const me = useQuery(meQuery());
  const next = caminhoSeguro(params.get("next"));

  if (params.get("motivo") === "abaixo-do-minimo") {
    return (
      <section className="mt-10 text-center">
        <div className="flex justify-center">
          <IlustracaoLinha tipo="escudo" />
        </div>
        <h1 className="mt-6 text-h1 font-extrabold">Ainda não dá para criar sua conta</h1>
        <p className="mx-auto mt-3 max-w-[320px] text-[17px] text-text-secondary">
          A TRAMA é para quem tem {config.data?.minAge ?? "a idade mínima de"} anos ou mais.
        </p>
        <Link href="/conta/termos#idade" className="mt-3 inline-flex min-h-11 items-center text-brand-text underline">
          Por que pedimos sua idade?
        </Link>
        <Link href="/" className={`mt-6 ${classePrimario}`}>
          Voltar ao início
        </Link>
      </section>
    );
  }

  if (me.isPending || config.isPending) return <Spinner />;
  if (!me.data) {
    return (
      <section className="mt-10 text-center">
        <p className="text-text-secondary">Entre na sua conta para continuar.</p>
        <Link href="/entrar" className={`mt-6 ${classePrimario}`}>
          Entrar
        </Link>
      </section>
    );
  }

  if (me.data.accountStatus === "pending_guardian" && config.data?.guardianFlowEnabled) return <Responsavel />;

  const destino = `/generos${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  const compras =
    me.data.protections.purchaseBlocked === null
      ? "Compras liberadas pela regra da plataforma"
      : me.data.protections.purchaseBlocked === "guardian_approval"
        ? "Compras só com aprovação do responsável"
        : "Compras ficam bloqueadas até os 18 anos";

  return (
    <section className="mt-8">
      <div className="flex justify-center">
        <IlustracaoLinha tipo="escudo" />
      </div>
      <h1 className="mt-6 text-center text-h1 font-extrabold">Sua conta tem proteções extras</h1>
      <p className="mx-auto mt-2 max-w-[330px] text-center text-text-secondary">
        Para quem tem menos de 18 anos, a TRAMA funciona assim:
      </p>
      <ul className="mt-6 grid gap-3">
        {[
          { Icone: Lock, texto: "Seu perfil começa privado" },
          { Icone: MessageCircle, texto: "Mensagens só de quem você segue" },
          { Icone: EyeOff, texto: "Sem anúncios nem recomendações com base no seu perfil" },
          { Icone: ShoppingBag, texto: compras },
        ].map(({ Icone, texto }) => (
          <li key={texto} className="flex items-center gap-3 rounded-md bg-surface p-3">
            <Icone size={22} aria-hidden="true" className="shrink-0 text-brand-text" />
            <span>{texto}</span>
          </li>
        ))}
      </ul>
      <Link href={destino} className={`mt-8 ${classePrimario}`}>
        Continuar
      </Link>
    </section>
  );
}

const conviteSchema = z.object({
  guardianEmail: z.string().trim().min(1, "Informe o e-mail do responsável.").email("Confira o e-mail: falta algo como nome@email.com."),
});

function Responsavel() {
  const router = useRouter();
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(conviteSchema), mode: "onBlur", defaultValues: { guardianEmail: "" } });

  const enviar = handleSubmit(async ({ guardianEmail }) => {
    setErro(null);
    try {
      await convidarResponsavel(guardianEmail);
      setEnviadoPara(guardianEmail);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setEnviadoPara(guardianEmail);
      else setErro("Não conseguimos enviar agora. Tente de novo.");
    }
  });

  if (enviadoPara) {
    return (
      <section className="mt-10 text-center">
        <div className="flex justify-center">
          <IlustracaoLinha tipo="envelope-ok" />
        </div>
        <h1 className="mt-6 text-h1 font-extrabold">Aguardando seu responsável</h1>
        <p className="mx-auto mt-3 max-w-[320px] text-text-secondary">
          Mandamos um convite para <strong className="text-text">{mascaraEmail(enviadoPara)}</strong>. Enquanto isso,
          você pode assistir como visitante.
        </p>
        <div className="mt-8 grid gap-3">
          <BotaoContagem chave={`trama:convite:${enviadoPara}`} aoClicar={async () => void (await convidarResponsavel(enviadoPara))}>
            Reenviar
          </BotaoContagem>
          <button type="button" onClick={() => setEnviadoPara(null)} className="min-h-11 text-text-secondary underline">
            Trocar e-mail
          </button>
          <button type="button" onClick={() => router.replace("/")} className="min-h-11">
            Ir para o início
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8">
      <div className="flex justify-center">
        <IlustracaoLinha tipo="escudo" />
      </div>
      <h1 className="mt-6 text-center text-h1 font-extrabold">Falta só uma pessoa</h1>
      <p className="mx-auto mt-3 max-w-[330px] text-center text-text-secondary">
        Seu responsável vai receber um e-mail. Com ele, vai poder ver seu tempo de uso, aprovar compras e mudar sua
        privacidade.
      </p>
      <form onSubmit={enviar} noValidate className="mt-6 grid gap-5">
        <CampoTexto
          rotulo="E-mail do responsável"
          type="email"
          inputMode="email"
          autoComplete="off"
          erro={errors.guardianEmail?.message}
          {...register("guardianEmail")}
        />
        {erro && <Aviso>{erro}</Aviso>}
        <BotaoEnviar enviando={isSubmitting} textoEnviando="Enviando…">
          <ShieldCheck size={20} aria-hidden="true" /> Enviar convite
        </BotaoEnviar>
      </form>
    </section>
  );
}
