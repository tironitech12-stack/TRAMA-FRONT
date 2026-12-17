import Link from "next/link";
import type { Classificacao, Novela } from "@/lib/mocks/dados";
import { formataNumero } from "@/lib/mocks/dados";

const corIdade: Record<Classificacao, string> = {
  L: "#16a34a",
  "10": "#0ea5e9",
  "12": "#eab308",
  "14": "#f97316",
  "16": "#dc2626", // ⚠ conferir cor oficial da faixa 16
  "18": "#111111",
};

export function SeloIdade({ valor }: { valor: Classificacao }) {
  return (
    <span
      aria-label={valor === "L" ? "Livre para todos os públicos" : `Não recomendado para menores de ${valor} anos`}
      className="inline-flex h-6 min-w-6 items-center justify-center rounded px-1 text-[11px] font-bold text-white ring-1 ring-white/30"
      style={{ background: corIdade[valor] }}
    >
      {valor}
    </span>
  );
}

export function SeloIA() {
  return (
    <span className="inline-flex h-6 items-center rounded bg-surface-2 px-2 text-[11px] font-semibold text-muted ring-1 ring-border">
      Feito com IA
    </span>
  );
}

export function Capa({ novela, className = "" }: { novela: Novela; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`Capa de ${novela.titulo}`}
      className={`relative aspect-[2/3] overflow-hidden rounded-xl ${className}`}
      style={{ background: `linear-gradient(160deg, ${novela.cores[0]}, ${novela.cores[1]})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <p className="absolute inset-x-2 bottom-2 font-display text-[15px] font-extrabold leading-tight text-white drop-shadow">
        {novela.titulo}
      </p>
    </div>
  );
}

export function CartaoNovela({ novela, largura = "w-32" }: { novela: Novela; largura?: string }) {
  return (
    <Link href={`/novela/${novela.slug}`} className={`block shrink-0 ${largura}`}>
      <Capa novela={novela} />
      <div className="mt-2 flex items-center gap-1.5">
        <SeloIdade valor={novela.classificacao} />
        <span className="truncate text-[13px] text-muted">
          {novela.genero} · {formataNumero(novela.visualizacoes)}
        </span>
      </div>
    </Link>
  );
}

export function Carrossel({ titulo, novelas, verTudo }: { titulo: string; novelas: Novela[]; verTudo?: string }) {
  if (novelas.length === 0) return null;
  return (
    <section aria-label={titulo} className="mt-6">
      <div className="mb-3 flex items-baseline justify-between px-4">
        <h2 className="text-xl font-bold">{titulo}</h2>
        {verTudo && (
          <Link href={verTudo} className="text-[13px] font-medium text-muted underline">
            Ver tudo
          </Link>
        )}
      </div>
      <div className="sem-barra flex gap-3 overflow-x-auto px-4">
        {novelas.map((n) => (
          <CartaoNovela key={n.slug} novela={n} />
        ))}
      </div>
    </section>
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
  variante?: "primario" | "secundario" | "fantasma" | "perigo";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-opacity disabled:opacity-50";
  const cores = {
    primario: "bg-brand text-brand-fg",
    secundario: "bg-surface-2 text-text ring-1 ring-border",
    fantasma: "text-text",
    perigo: "bg-danger text-white",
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

export function TopoPagina({ titulo, voltar }: { titulo: string; voltar?: string }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-14 items-center gap-2 border-b border-border bg-bg/95 px-2 backdrop-blur">
      {voltar && (
        <Link href={voltar} aria-label="Voltar" className="flex size-11 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
      )}
      <h1 className={`text-lg font-bold ${voltar ? "" : "px-2"}`}>{titulo}</h1>
    </header>
  );
}
