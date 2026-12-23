import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Bell, ChevronRight, Play, Search, ShieldCheck, Sparkles } from "lucide-react";
import type { Novela } from "@/lib/mocks/dados";
import { formataNumero } from "@/lib/mocks/dados";

export function Logo({ className = "text-[26px]", href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} aria-label="TRAMA, ir para o início" className={`font-display font-extrabold leading-none tracking-tight text-white ${className}`}>
      TR
      <span className="relative inline-block">
        A
        <svg viewBox="0 0 10 12" className="absolute left-1/2 top-[52%] h-[0.38em] -translate-x-1/2 fill-brand" aria-hidden="true">
          <path d="M0 0l10 6-10 6z" />
        </svg>
      </span>
      MA
    </Link>
  );
}

/** Cabeçalho padrão: linha da marca (com sino/busca) + linha de título com voltar. */
export function Cabecalho({
  titulo,
  voltar,
  sino = true,
  busca = false,
  direita,
  rotuloMarca,
}: {
  titulo?: string;
  voltar?: string;
  sino?: boolean;
  busca?: boolean;
  direita?: React.ReactNode;
  rotuloMarca?: string;
}) {
  return (
    <header className="border-b border-border bg-bg">
      <div className="flex min-h-14 items-center justify-between px-4">
        <div className="flex items-baseline gap-3">
          <Logo />
          {rotuloMarca && (
            <>
              <span aria-hidden="true" className="h-5 w-px self-center bg-border" />
              <span className="text-lg font-medium text-brand-text">{rotuloMarca}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          {busca && (
            <Link href="/descobrir" aria-label="Buscar" className="flex size-11 items-center justify-center">
              <Search size={24} />
            </Link>
          )}
          {sino && (
            <Link href="/notificacoes" aria-label="Notificações, há novas" className="relative flex size-11 items-center justify-center">
              <Bell size={24} />
              <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-pink" />
            </Link>
          )}
        </div>
      </div>
      {titulo && (
        <div className="flex min-h-14 items-center justify-between gap-2 px-2 pb-1">
          <div className="flex items-center gap-1">
            {voltar && (
              <Link href={voltar} aria-label="Voltar" className="flex size-11 items-center justify-center">
                <ArrowLeft size={26} />
              </Link>
            )}
            <h1 className={`text-[26px] font-bold ${voltar ? "" : "pl-2"}`}>{titulo}</h1>
          </div>
          {direita}
        </div>
      )}
    </header>
  );
}

export function Botao({
  children,
  href,
  variante = "primario",
  className = "",
  ...resto
}: {
  children: React.ReactNode;
  href?: string;
  variante?: "primario" | "contorno" | "fantasia" | "perigo-contorno";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 text-lg font-bold transition-opacity active:opacity-80 disabled:opacity-50";
  const cores = {
    primario: "bg-brand text-brand-fg hover:bg-brand-hover active:bg-brand-pressed",
    contorno: "border border-white/80 text-text",
    fantasia: "text-text font-medium",
    "perigo-contorno": "border border-border text-danger",
  }[variante];
  if (href)
    return (
      <Link href={href} className={`${base} ${cores} ${className}`}>
        {children}
      </Link>
    );
  return (
    <button className={`${base} ${cores} ${className}`} {...resto}>
      {children}
    </button>
  );
}

export function Chip({ ativo, href, children }: { ativo?: boolean; href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={ativo ? "true" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-6 text-[17px] font-semibold ${ativo ? "border-brand bg-brand text-white" : "border-border bg-transparent text-text"}`}
    >
      {children}
    </Link>
  );
}

/**
 * Cores por faixa da classificação indicativa (ClassInd).
 * A faixa 6 (criada em out/2025) ainda precisa ser conferida no manual vigente — ver docs/plano/06 §4.
 */
const coresIdade: Record<string, string> = {
  L: "bg-[#0c9447] text-white",
  "6": "bg-[#5aa9e6] text-black",
  "10": "bg-[#0f7dc2] text-white",
  "12": "bg-[#f8c411] text-black",
  "14": "bg-[#e67824] text-black",
  "16": "bg-[#db2827] text-white",
  "18": "bg-black text-white ring-1 ring-white/40",
};

export function SeloIdade({ valor }: { valor: string }) {
  return (
    <span
      aria-label={valor === "L" ? "Livre para todos os públicos" : `Não recomendado para menores de ${valor} anos`}
      className={`inline-flex h-6 min-w-6 items-center justify-center rounded px-1 text-[11px] font-extrabold ${coresIdade[valor] ?? "bg-surface-3 text-text"}`}
    >
      {valor}
    </span>
  );
}

export function SeloIA() {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-md border border-border bg-surface-2 px-2 text-[11px] font-semibold text-muted">
      <Sparkles size={12} /> Feito com IA
    </span>
  );
}

/** Cartão horizontal "Em alta na busca": imagem à esquerda, texto e botão play. */
export function LinhaNovela({ n }: { n: Novela }) {
  return (
    <Link href={`/novela/${n.slug}`} className="flex overflow-hidden rounded-2xl border border-border bg-surface">
      <Image src={n.wide} alt={`Capa de ${n.titulo}`} width={510} height={169} className="h-[132px] w-[46%] shrink-0 object-cover" />
      <div className="flex min-w-0 flex-1 items-center gap-2 px-4 py-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[19px] font-bold">{n.titulo}</h3>
          <p className="line-clamp-2 text-[13px] leading-[18px] text-muted">{n.sinopse}</p>
          <p className="mt-1 text-[14px]">
            <span className="font-semibold text-pink-text">{n.genero}</span>
            <span className="text-muted"> • {n.episodios} episódios</span>
          </p>
        </div>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand" aria-hidden="true">
          <Play size={22} fill="white" />
        </span>
      </div>
    </Link>
  );
}

export function CartaoVertical({ n, largura = "w-[140px]" }: { n: Novela; largura?: string }) {
  return (
    <Link href={`/novela/${n.slug}`} className={`block shrink-0 ${largura}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-surface">
        <Image src={n.capa} alt={`Capa de ${n.titulo}`} fill sizes="160px" className="object-cover" />
        <span className="absolute left-2 top-2"><SeloIdade valor={n.classificacao} /></span>
      </div>
      <p className="mt-2 truncate text-[15px] font-bold">{n.titulo}</p>
      <p className="truncate text-[13px] text-muted">{n.genero} • {formataNumero(n.visualizacoes)} views</p>
    </Link>
  );
}

export function Secao({ titulo, children, verTudo }: { titulo: string; children: React.ReactNode; verTudo?: string }) {
  return (
    <section aria-label={titulo} className="mt-6">
      <div className="mb-3 flex items-baseline justify-between px-4">
        <h2 className="text-[22px] font-bold">{titulo}</h2>
        {verTudo && (
          <Link href={verTudo} className="flex items-center text-[14px] font-semibold text-brand-text">
            Ver tudo <ChevronRight size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function AvisoDireitos({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-danger/40 bg-danger-bg p-4">
      <ShieldCheck className="mt-0.5 shrink-0 text-danger" size={26} />
      <div className="text-[14px] leading-5">{children}</div>
    </div>
  );
}

export function Campo({ id, rotulo, children }: { id: string; rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {rotulo}
      </label>
      {children}
    </div>
  );
}

export const classeInput =
  "min-h-12 w-full rounded-xl border border-border bg-surface-2 px-4 text-[16px] text-text placeholder:text-muted";

export function CabecalhoStudio({ titulo, voltar }: { titulo?: string; voltar?: string }) {
  return (
    <header className="border-b border-border">
      <div className="flex min-h-16 items-center justify-between px-4">
        <div className="flex items-baseline gap-3">
          <Logo className="text-[26px]" href="/studio" />
          <span aria-hidden="true" className="h-5 w-px self-center bg-border" />
          <span className="text-[22px] font-medium text-[#a78bfa]">Studio</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/notificacoes" aria-label="Notificações, há novas" className="relative flex size-11 items-center justify-center">
            <Bell size={24} />
            <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-pink" />
          </Link>
          <Link href="/conta" aria-label="Perfil do criador">
            <Image src="/img/avatar-feira.jpg" alt="" width={80} height={80} className="size-11 rounded-full border-2 border-brand object-cover" />
          </Link>
        </div>
      </div>
      {titulo && (
        <div className="flex items-center gap-1 px-2 pb-3">
          {voltar && (
            <Link href={voltar} aria-label="Voltar" className="flex size-11 items-center justify-center">
              <ArrowLeft size={26} />
            </Link>
          )}
          <h1 className={`text-[28px] font-bold ${voltar ? "" : "pl-2"}`}>{titulo}</h1>
        </div>
      )}
    </header>
  );
}
