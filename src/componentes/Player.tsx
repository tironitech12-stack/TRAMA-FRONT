"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formataReais } from "@/lib/mocks/dados";

type Props = {
  slug: string;
  titulo: string;
  ep: number;
  total: number;
  gratis: number;
  precoCentavos: number;
  restantesCentavos: number;
  cores: [string, string];
  idade: string;
};

const DURACAO = 90; // segundos (mock)
const falas = [
  "— Você não pertence a este lugar.",
  "— Então me diga quem eu sou.",
  "— Ainda não é hora de você saber.",
  "— Eu já sei mais do que você imagina.",
];

export function Player(p: Props) {
  const [tocando, setTocando] = useState(true);
  const [seg, setSeg] = useState(0);
  const [legenda, setLegenda] = useState(true);
  const [comprado, setComprado] = useState(false);

  useEffect(() => {
    // lê o que o usuário já "comprou" (mock; trocar pelo backend)
    const salvo = JSON.parse(localStorage.getItem("trama:comprados") ?? "[]") as string[];
    setComprado(salvo.includes(`${p.slug}:${p.ep}`) || salvo.includes(`${p.slug}:*`));
  }, [p.slug, p.ep]);

  const bloqueado = p.ep > p.gratis && !comprado;

  useEffect(() => {
    if (!tocando || bloqueado || seg >= DURACAO) return;
    const t = setInterval(() => setSeg((s) => Math.min(s + 1, DURACAO)), 1000);
    return () => clearInterval(t);
  }, [tocando, bloqueado, seg]);

  function comprar(escopo: "ep" | "todos") {
    const salvo = JSON.parse(localStorage.getItem("trama:comprados") ?? "[]") as string[];
    salvo.push(escopo === "ep" ? `${p.slug}:${p.ep}` : `${p.slug}:*`);
    localStorage.setItem("trama:comprados", JSON.stringify(salvo));
    setComprado(true);
  }

  const proximo = p.ep < p.total ? p.ep + 1 : null;
  const terminou = seg >= DURACAO;

  return (
    <div
      className="relative mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden text-white"
      style={{ background: `linear-gradient(170deg, ${p.cores[0]}, ${p.cores[1]})` }}
    >
      <div className="flex items-center justify-between p-2">
        <Link href={`/novela/${p.slug}`} aria-label="Voltar para a novela" className="flex size-11 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <p className="text-[13px] font-semibold">
          {p.titulo} · Ep. {p.ep}
        </p>
        <span className="rounded bg-black/40 px-2 py-1 text-[11px] font-bold">{p.idade}</span>
      </div>

      <div className="relative flex flex-1 items-center justify-center">
        {!bloqueado && (
          <button
            onClick={() => setTocando((t) => !t)}
            aria-label={tocando ? "Pausar" : "Reproduzir"}
            className="absolute inset-0"
          />
        )}
        {!bloqueado && !tocando && (
          <span className="pointer-events-none rounded-full bg-black/50 p-5 text-3xl" aria-hidden="true">
            ▶
          </span>
        )}
        {!bloqueado && (
          <p className="absolute left-3 top-2 rounded bg-black/40 px-2 py-1 text-[11px]">
            Vídeo de demonstração · conteúdo gerado por IA
          </p>
        )}
        {!bloqueado && legenda && (
          <p className="pointer-events-none absolute inset-x-6 bottom-28 rounded bg-black/70 px-3 py-2 text-center text-base">
            {falas[Math.floor(seg / 6) % falas.length]}
          </p>
        )}
      </div>

      {!bloqueado && (
        <div className="bg-black/50 p-3">
          <div
            role="progressbar"
            aria-label="Progresso do episódio"
            aria-valuemin={0}
            aria-valuemax={DURACAO}
            aria-valuenow={seg}
            className="h-1 w-full rounded bg-white/30"
          >
            <div className="h-1 rounded bg-brand" style={{ width: `${(seg / DURACAO) * 100}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[13px]">
            <button onClick={() => setLegenda((l) => !l)} aria-pressed={legenda} className="min-h-11 rounded px-3 ring-1 ring-white/40">
              Legendas {legenda ? "ligadas" : "desligadas"}
            </button>
            <span>
              {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")} / 1:30
            </span>
          </div>
        </div>
      )}

      {terminou && !bloqueado && (
        <div role="dialog" aria-label="Fim do episódio" className="absolute inset-x-4 bottom-32 rounded-xl bg-bg/95 p-4 text-text ring-1 ring-border">
          <p className="font-bold">Fim do episódio {p.ep}</p>
          {proximo ? (
            <div className="mt-3 flex gap-2">
              <Link href={`/assistir/${p.slug}/${proximo}`} className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-brand font-semibold">
                Próximo episódio
              </Link>
              <button onClick={() => setSeg(0)} className="min-h-11 rounded-xl bg-surface-2 px-4 ring-1 ring-border">
                Rever
              </button>
            </div>
          ) : (
            <p className="mt-1 text-muted">Você chegou ao último episódio publicado.</p>
          )}
        </div>
      )}

      {bloqueado && (
        <div role="dialog" aria-label="Episódio bloqueado" className="absolute inset-0 flex items-end bg-black/70">
          <div className="w-full rounded-t-2xl bg-bg p-5 text-text ring-1 ring-border">
            <h2 className="text-xl font-bold">Continue assistindo</h2>
            <p className="mt-1 text-muted">
              O episódio {p.ep} de “{p.titulo}” é pago. Você paga uma vez e assiste quando quiser. Sem renovação automática.
            </p>
            <div className="mt-4 grid gap-2">
              <button onClick={() => comprar("ep")} className="min-h-12 rounded-xl bg-brand px-4 font-semibold text-brand-fg">
                Comprar este episódio · {formataReais(p.precoCentavos)}
              </button>
              <button onClick={() => comprar("todos")} className="min-h-12 rounded-xl bg-surface-2 px-4 font-semibold ring-1 ring-border">
                Episódios que faltam · {formataReais(p.restantesCentavos)}
              </button>
              <Link href="/premium" className="flex min-h-12 items-center justify-center rounded-xl px-4 font-semibold text-premium ring-1 ring-premium">
                Ver o Premium
              </Link>
              <Link href={`/novela/${p.slug}`} className="flex min-h-11 items-center justify-center text-muted underline">
                Agora não, voltar
              </Link>
            </div>
            <p className="mt-3 text-[11px] text-muted">
              Pagamento simulado nesta versão de demonstração. Reembolso: veja a política (7 dias, sem episódio assistido).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
