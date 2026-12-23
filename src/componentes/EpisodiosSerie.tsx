"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Lock, Play, X } from "lucide-react";
import { Botao } from "@/componentes/ui";

type Dados = {
  slug: string;
  titulo: string;
  wide: string;
  total: number;
  gratis: number;
  sinopse: string;
  precoEp: string;
  precoTemporada: string;
  titulos: string[];
  relacionados: { slug: string; titulo: string; wide: string; genero: string }[];
};

const p2 = (n: number) => String(n).padStart(2, "0");
const abas = ["Episódios", "Sobre", "Relacionados"] as const;

export function EpisodiosSerie(d: Dados) {
  const [aba, setAba] = useState<(typeof abas)[number]>("Episódios");
  const [aberto, setAberto] = useState<number | null>(null);
  const [plano, setPlano] = useState<"episodio" | "temporada">("temporada");
  const restantes = aberto ? d.total - aberto + 1 : 0;

  return (
    <>
      <div role="tablist" aria-label="Seções da série" className="flex border-b border-border">
        {abas.map((a) => (
          <button
            key={a}
            role="tab"
            aria-selected={aba === a}
            onClick={() => setAba(a)}
            className={`relative min-h-12 flex-1 text-[17px] font-semibold ${aba === a ? "text-text" : "text-muted"}`}
          >
            {a}
            {aba === a && <span className="absolute inset-x-6 bottom-0 h-[3px] rounded-full bg-brand" />}
          </button>
        ))}
      </div>

      {aba === "Episódios" && (
        <ol className="grid gap-3 p-4">
          {Array.from({ length: Math.min(d.total, 12) }, (_, i) => i + 1).map((ep) => {
            const livre = ep <= d.gratis;
            const corpo = (
              <>
                <Image src={d.wide} alt="" width={327} height={136} className="h-[84px] w-[132px] shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] text-muted">Episódio {p2(ep)}</p>
                  <p className="truncate text-[18px] font-bold">{d.titulos[ep - 1] ?? `Episódio ${ep}`}</p>
                  <p className="text-[13px] text-muted">3 min</p>
                </div>
                {livre ? <Play size={22} className="text-brand-text" fill="currentColor" /> : <Lock size={22} className="text-brand-text" />}
              </>
            );
            const cls = "flex items-center gap-3 rounded-2xl border border-border bg-surface p-2 pr-4 text-left";
            return (
              <li key={ep}>
                {livre ? (
                  <Link href={`/assistir/${d.slug}/${ep}`} className={cls}>{corpo}</Link>
                ) : (
                  <button onClick={() => setAberto(ep)} className={`${cls} w-full`} aria-label={`Episódio ${ep}, bloqueado. Ver opções`}>{corpo}</button>
                )}
              </li>
            );
          })}
          {d.total > 12 && <p className="py-2 text-center text-[14px] text-muted">Mais {d.total - 12} episódios nesta série.</p>}
        </ol>
      )}

      {aba === "Sobre" && (
        <div className="p-4">
          <p className="text-[17px] leading-7">{d.sinopse}</p>
          <p className="mt-4 text-[14px] text-muted">Conteúdo criado com apoio de inteligência artificial.</p>
        </div>
      )}

      {aba === "Relacionados" && (
        <ul className="grid gap-3 p-4">
          {d.relacionados.map((r) => (
            <li key={r.slug}>
              <Link href={`/novela/${r.slug}`} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-2">
                <Image src={r.wide} alt="" width={327} height={136} className="h-[72px] w-[116px] rounded-xl object-cover" />
                <div>
                  <p className="text-[17px] font-bold">{r.titulo}</p>
                  <p className="text-[13px] font-semibold text-pink-text">{r.genero}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {aberto && (
        <div role="dialog" aria-modal="true" aria-label="Desbloquear episódios" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[92dvh] w-full max-w-[440px] overflow-y-auto rounded-3xl border border-border bg-[#0d111c]">
            <div className="relative">
              <Image src="/img/paywall-feira.jpg" alt="" width={738} height={405} className="aspect-[16/10] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d111c] via-transparent to-transparent" />
              <span className="absolute left-3 top-3 flex size-11 items-center justify-center rounded-xl bg-brand" aria-hidden="true"><Lock size={22} /></span>
              <button onClick={() => setAberto(null)} aria-label="Fechar" className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-black/60"><X size={22} /></button>
            </div>
            <div className="px-5 pb-5">
              <h2 className="text-center text-[30px] font-extrabold leading-9">A confusão só está começando!</h2>
              <p className="mt-2 text-center text-[16px] text-muted">Desbloqueie os próximos episódios e acompanhe a história sem interrupções.</p>
              <fieldset className="mt-4 grid gap-3">
                <legend className="sr-only">Escolha o que desbloquear</legend>
                <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 ${plano === "episodio" ? "border-brand bg-brand-soft/40" : "border-border"}`}>
                  <input type="radio" name="plano" checked={plano === "episodio"} onChange={() => setPlano("episodio")} className="size-5 accent-brand" />
                  <span>
                    <span className="block text-[17px] font-bold">Próximo episódio • {d.precoEp}</span>
                    <span className="block text-[14px] text-muted">Desbloqueia o Episódio {p2(aberto)} (1 episódio)</span>
                  </span>
                </label>
                <label className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 ${plano === "temporada" ? "border-brand bg-brand-soft/40" : "border-border"}`}>
                  <span className="absolute -top-3 left-4 rounded-md bg-pink-strong px-2 py-0.5 text-[11px] font-extrabold uppercase text-white">Recomendado</span>
                  <input type="radio" name="plano" checked={plano === "temporada"} onChange={() => setPlano("temporada")} className="size-5 accent-brand" />
                  <span>
                    <span className="block text-[17px] font-bold">Temporada completa • {d.precoTemporada}</span>
                    <span className="block text-[14px] text-muted">Desbloqueia os Episódios {p2(aberto)} ao {p2(d.total)} ({restantes} episódios)</span>
                  </span>
                </label>
              </fieldset>
              <Botao href={`/pagamento/${d.slug}?plano=${plano}&ep=${aberto}`} className="mt-4">
                <Lock size={20} /> {plano === "temporada" ? "Desbloquear temporada" : "Desbloquear episódio"}
              </Botao>
              <button onClick={() => setAberto(null)} className="mt-2 flex min-h-12 w-full items-center justify-center text-[17px] text-muted">Agora não</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
