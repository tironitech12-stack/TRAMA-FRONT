"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { meQuery } from "@/lib/api/conta";
import { semBarra } from "./BarraInferior";
import {
  aoMudarConsentimento,
  aoPedirPreferencias,
  consentimentoAtual,
  salvaConsentimento,
  sincronizaConsentimento,
} from "@/lib/consentimento";
import type { ConsentChoices } from "@/lib/contratos/conta";

const classeBotao =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-border-strong px-2 text-[14px] font-semibold hover:bg-surface-3";

const temEscolha = () => consentimentoAtual() !== null;

/**
 * ESP-22 — Aviso de cookies. Não modal, não rouba foco, "Rejeitar" com o mesmo peso de "Aceitar".
 * No player fica recolhido numa barra de 1 linha para não cobrir os controles.
 */
export function AvisoCookies() {
  const escolhido = useSyncExternalStore(aoMudarConsentimento, temEscolha, () => true);
  const [painel, setPainel] = useState(false);
  const [expandido, setExpandido] = useState(false);
  const caminho = usePathname();
  const noPlayer = caminho.startsWith("/assistir");
  const comBarra = !semBarra.some((p) => caminho.startsWith(p));

  useEffect(() => {
    void sincronizaConsentimento();
    return aoPedirPreferencias(() => setPainel(true));
  }, []);

  const decide = (c: ConsentChoices) => salvaConsentimento(c);

  return (
    <>
      {!escolhido && !painel && (
        <section
          aria-label="Aviso de cookies"
          className={`fixed inset-x-0 z-40 mx-auto max-w-[480px] rounded-t-xl border border-border bg-surface-2 p-4 shadow-lg lg:bottom-4 lg:left-4 lg:right-auto lg:mx-0 lg:w-[420px] lg:rounded-xl ${
            comBarra ? "bottom-[calc(68px+env(safe-area-inset-bottom))] lg:bottom-4" : "bottom-0 lg:bottom-4"
          }`}
        >
          {noPlayer && !expandido ? (
            <button type="button" onClick={() => setExpandido(true)} className="flex min-h-11 w-full items-center justify-between text-[15px]">
              <span>Cookies: escolher</span>
              <span aria-hidden="true">›</span>
            </button>
          ) : (
            <>
              <h2 className="font-display text-[17px] font-bold">Sua privacidade</h2>
              <p className="mt-1 text-[14px] leading-5 text-text-secondary">
                Usamos cookies essenciais para o app funcionar. Com sua permissão, também usamos cookies de{" "}
                <strong className="text-text">medição</strong> e de <strong className="text-text">personalização</strong>.{" "}
                <Link href="/conta/termos#cookies" className="underline">
                  Política de cookies
                </Link>
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" className={classeBotao} onClick={() => decide({ analytics: false, personalization: false, marketing: false })}>
                  Rejeitar opcionais
                </button>
                <button type="button" className={classeBotao} onClick={() => setPainel(true)}>
                  Personalizar
                </button>
                <button type="button" className={classeBotao} onClick={() => decide({ analytics: true, personalization: true, marketing: true })}>
                  Aceitar todos
                </button>
              </div>
            </>
          )}
        </section>
      )}
      {painel && <PainelPreferencias aoFechar={() => setPainel(false)} />}
    </>
  );
}

function PainelPreferencias({ aoFechar }: { aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const atual = consentimentoAtual();
  const me = useQuery(meQuery());
  // Conta < 18: sem marketing e sem personalização (estudo legal §2.3).
  const menor = !!me.data && me.data.ageBand !== "adult";
  const [escolhas, setEscolhas] = useState<ConsentChoices>({
    analytics: atual?.analytics ?? false,
    personalization: atual?.personalization ?? false,
    marketing: atual?.marketing ?? false,
  });
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  const linhas: { chave: keyof ConsentChoices | "essenciais"; titulo: string; texto: string }[] = [
    { chave: "essenciais", titulo: "Essenciais", texto: "Login, segurança e preferências. Sempre ativos." },
    { chave: "analytics", titulo: "Medição de uso", texto: "Entender quais telas e episódios funcionam melhor." },
    ...(menor
      ? []
      : [
          { chave: "personalization" as const, titulo: "Personalização", texto: "Recomendar novelas pelo que você assiste." },
          { chave: "marketing" as const, titulo: "Marketing", texto: "Mostrar a TRAMA em outros sites e medir campanhas." },
        ]),
  ];

  function salvar() {
    salvaConsentimento(menor ? { ...escolhas, personalization: false, marketing: false } : escolhas);
    setSalvo(true);
    setTimeout(aoFechar, 900);
  }

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      aria-labelledby="titulo-cookies"
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full max-w-[480px] rounded-t-xl border border-border bg-surface-2 p-5 text-text backdrop:bg-black/60"
    >
      <h2 id="titulo-cookies" className="font-display text-h3 font-bold">
        Preferências de cookies
      </h2>
      <ul className="mt-4 grid gap-1">
        {linhas.map((l) => {
          const fixo = l.chave === "essenciais";
          const ligado = fixo || escolhas[l.chave as keyof ConsentChoices];
          return (
            <li key={l.chave} className="flex items-start gap-3 py-2">
              <div className="flex-1">
                <p className="font-semibold" id={`ck-${l.chave}`}>
                  {l.titulo}
                </p>
                <p className="text-caption text-text-secondary">{l.texto}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={ligado}
                aria-labelledby={`ck-${l.chave}`}
                disabled={fixo}
                onClick={() => !fixo && setEscolhas((e) => ({ ...e, [l.chave]: !e[l.chave as keyof ConsentChoices] }))}
                className={`relative mt-1 h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${ligado ? "bg-brand" : "bg-surface-3"}`}
              >
                <span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${ligado ? "left-6" : "left-1"}`} />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={salvar}
          className="inline-flex min-h-13 items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover"
        >
          Salvar escolhas
        </button>
        <button type="button" onClick={aoFechar} className="min-h-11 text-text-secondary">
          Voltar
        </button>
      </div>
      {salvo && (
        <p role="status" className="mt-2 text-center text-caption text-success-text">
          Preferências salvas
        </p>
      )}
    </dialog>
  );
}
