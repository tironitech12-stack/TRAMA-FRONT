"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Flag, Lock, Pause, Play } from "lucide-react";

type Props = {
  slug: string;
  titulo: string;
  tituloEp: string;
  ep: number;
  total: number;
  gratis: number;
  precoEp: string;
  precoTemporada: string;
  imagem: string;
  idade: string;
};

const DURACAO = 90; // segundos (demonstração)
const falas = [
  "— Isso aqui não é o que eu pedi!",
  "— Ah, é? Então me mostra o troco certo.",
  "— O limão tá a R$ 4,99, freguesa!",
  "— Quatro e noventa e nove? Tá de brincadeira!",
];
const p2 = (n: number) => String(n).padStart(2, "0");

function assinaArmazenamento(avisar: () => void) {
  window.addEventListener("storage", avisar);
  return () => window.removeEventListener("storage", avisar);
}

export function Player(p: Props) {
  const [tocando, setTocando] = useState(true);
  const [seg, setSeg] = useState(0);
  const [legenda, setLegenda] = useState(true);
  // Compras simuladas no localStorage; no servidor ainda não há compra (evita erro de hidratação).
  const salvo = useSyncExternalStore(
    assinaArmazenamento,
    () => localStorage.getItem("trama:comprados") ?? "[]",
    () => "[]",
  );
  const lista = JSON.parse(salvo) as string[];
  const comprado = lista.includes(`${p.slug}:${p.ep}`) || lista.includes(`${p.slug}:*`);

  const bloqueado = p.ep > p.gratis && !comprado;

  useEffect(() => {
    if (!tocando || bloqueado || seg >= DURACAO) return;
    const t = setInterval(() => setSeg((s) => Math.min(s + 1, DURACAO)), 1000);
    return () => clearInterval(t);
  }, [tocando, bloqueado, seg]);

  const proximo = p.ep < p.total ? p.ep + 1 : null;
  const terminou = seg >= DURACAO;

  return (
    <div className="relative mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden bg-black text-white">
      <Image src={p.imagem} alt="" fill priority sizes="480px" className="object-cover opacity-70 blur-[2px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />

      <div className="relative z-10 flex items-center justify-between p-2">
        <Link href={`/novela/${p.slug}`} aria-label="Voltar para a série" className="flex size-11 items-center justify-center"><ArrowLeft size={26} /></Link>
        <div className="min-w-0 text-center">
          <p className="truncate text-[15px] font-bold">{p.titulo}</p>
          <p className="truncate text-[12px] text-white/70">Ep. {p2(p.ep)} • {p.tituloEp}</p>
        </div>
        <Link href={`/denunciar/${p.slug}/${p.ep}`} aria-label="Denunciar episódio" className="flex size-11 items-center justify-center"><Flag size={22} /></Link>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center">
        {!bloqueado && (
          <button onClick={() => setTocando((t) => !t)} aria-label={tocando ? "Pausar" : "Reproduzir"} className="absolute inset-0 flex items-center justify-center">
            {!tocando && <span className="rounded-full bg-black/60 p-5"><Play size={40} fill="white" /></span>}
          </button>
        )}
        {!bloqueado && <p className="pointer-events-none absolute left-3 top-2 rounded bg-black/50 px-2 py-1 text-[11px]">Vídeo de demonstração • Feito com IA • {p.idade === "L" ? "Livre" : `${p.idade} anos`}</p>}
        {!bloqueado && legenda && <p className="pointer-events-none absolute inset-x-6 bottom-6 rounded-lg bg-black/70 px-3 py-2 text-center text-[17px]">{falas[Math.floor(seg / 6) % falas.length]}</p>}
      </div>

      {!bloqueado && (
        <div className="relative z-10 bg-black/60 p-3 pb-5">
          <div role="progressbar" aria-label="Progresso do episódio" aria-valuemin={0} aria-valuemax={DURACAO} aria-valuenow={seg} className="h-1.5 w-full rounded-full bg-white/25">
            <div className="h-1.5 rounded-full bg-brand" style={{ width: `${(seg / DURACAO) * 100}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[14px]">
            <button onClick={() => setTocando((t) => !t)} aria-label={tocando ? "Pausar" : "Reproduzir"} className="flex size-11 items-center justify-center">{tocando ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" />}</button>
            <span>{Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")} / 1:30</span>
            <button onClick={() => setLegenda((l) => !l)} aria-pressed={legenda} className={`min-h-11 rounded-lg px-3 font-semibold ring-1 ${legenda ? "bg-brand ring-brand" : "ring-white/40"}`}>CC</button>
          </div>
        </div>
      )}

      {terminou && !bloqueado && (
        <div role="dialog" aria-label="Fim do episódio" className="absolute inset-x-4 bottom-36 z-20 rounded-2xl border border-border bg-bg/95 p-4">
          <p className="text-[18px] font-bold">Fim do episódio {p2(p.ep)}</p>
          {proximo ? (
            <div className="mt-3 flex gap-2">
              <Link href={`/assistir/${p.slug}/${proximo}`} className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-brand font-bold">Próximo episódio</Link>
              <button onClick={() => setSeg(0)} className="min-h-12 rounded-xl border border-border px-4">Rever</button>
            </div>
          ) : (
            <p className="mt-1 text-muted">Você chegou ao último episódio publicado.</p>
          )}
        </div>
      )}

      {bloqueado && (
        <div role="dialog" aria-label="Episódio bloqueado" className="absolute inset-0 z-30 flex items-end bg-black/75">
          <div className="w-full rounded-t-3xl border-t border-border bg-[#0d111c] p-5">
            <span className="flex size-12 items-center justify-center rounded-xl bg-brand"><Lock size={24} /></span>
            <h2 className="mt-3 text-[28px] font-extrabold leading-8">A confusão só está começando!</h2>
            <p className="mt-1 text-[16px] text-muted">O episódio {p2(p.ep)} é pago. Você paga uma vez e assiste quando quiser, sem renovação automática.</p>
            <div className="mt-4 grid gap-3">
              <Link href={`/pagamento/${p.slug}?plano=temporada&ep=${p.ep}`} className="flex min-h-14 items-center justify-center rounded-2xl bg-brand px-4 text-[17px] font-bold">Temporada completa • {p.precoTemporada}</Link>
              <Link href={`/pagamento/${p.slug}?plano=episodio&ep=${p.ep}`} className="flex min-h-14 items-center justify-center rounded-2xl border border-border px-4 text-[17px] font-bold">Só este episódio • {p.precoEp}</Link>
              <Link href={`/novela/${p.slug}`} className="flex min-h-11 items-center justify-center text-[16px] text-muted">Agora não</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
