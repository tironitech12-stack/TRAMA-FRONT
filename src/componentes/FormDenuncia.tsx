"use client";

import Link from "next/link";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Botao } from "@/componentes/ui";

const motivos = ["Violência ou conteúdo perigoso", "Assédio ou discurso de ódio", "Conteúdo sexual inadequado", "Direitos autorais", "Spam ou fraude", "Outro motivo"];

export function FormDenuncia({ voltar }: { voltar: string }) {
  const [motivo, setMotivo] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [enviada, setEnviada] = useState(false);

  if (enviada)
    return (
      <div role="status" className="px-4 py-10 text-center">
        <ShieldCheck className="mx-auto text-brand-text" size={56} />
        <h2 className="mt-4 text-[26px] font-extrabold">Denúncia enviada</h2>
        <p className="mt-2 text-muted">Vamos analisar e você recebe o resultado nas notificações.</p>
        <Botao href={voltar} className="mt-6">Voltar</Botao>
      </div>
    );

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (motivo) setEnviada(true); }} className="px-4 pb-8">
      <fieldset>
        <legend className="mt-5 text-[22px] font-bold leading-7">Por que você está denunciando este conteúdo?</legend>
        <div className="mt-3 grid gap-1">
          {motivos.map((m) => (
            <label key={m} className="flex min-h-12 cursor-pointer items-center gap-4 text-[19px]">
              <input type="radio" name="motivo" value={m} checked={motivo === m} onChange={() => setMotivo(m)} className="size-7 accent-brand" />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="desc" className="mt-5 block text-[18px] font-medium">Descrição (opcional)</label>
      <div className="relative mt-1">
        <textarea id="desc" maxLength={500} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Descreva o problema, se quiser..." className="h-28 w-full resize-none rounded-xl border border-border bg-transparent p-4 text-[17px] placeholder:text-muted" />
        <span className="absolute bottom-2 right-3 text-[14px] text-muted">{texto.length}/500</span>
      </div>
      <p className="mt-3 flex items-start gap-2 text-[15px] text-muted"><ShieldCheck size={22} className="shrink-0 text-brand-text" /> Sua denúncia será analisada e não será compartilhada com o criador.</p>
      <Botao type="submit" disabled={!motivo} className="mt-5">Enviar denúncia</Botao>
      <Link href={voltar} className="mt-3 flex min-h-14 w-full items-center justify-center rounded-2xl border border-white/70 text-[19px] font-semibold">Cancelar</Link>
    </form>
  );
}
