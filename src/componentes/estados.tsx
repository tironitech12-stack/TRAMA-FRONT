import Link from "next/link";
import { RotateCw, WifiOff } from "lucide-react";

/**
 * Estados de tela do design system (docs/plano/01-design-system.md §5):
 * nada abaixo de 300 ms, Spinner até ~1 s, Skeleton acima disso; vazio ilustrado;
 * erro sempre com "Tentar de novo"; offline com o que estiver em cache.
 */

export function Spinner({ rotulo = "Carregando…" }: { rotulo?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-2 py-6 text-caption text-text-secondary">
      <span aria-hidden="true" className="size-7 animate-spin rounded-full border-[3px] border-brand-soft border-t-brand-text" />
      {rotulo}
    </div>
  );
}

/** Bloco cinza com brilho, para montar o esqueleto da tela (ex.: Início em loading, modelo 04). */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-md bg-surface-2 before:absolute before:inset-0 before:-translate-x-full before:animate-[brilho_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent ${className}`}
    />
  );
}

export function EstadoVazio({
  titulo,
  texto,
  acao,
  ilustracao,
}: {
  titulo: string;
  texto?: string;
  acao?: { rotulo: string; href: string };
  ilustracao?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col items-center px-6 py-10 text-center">
      {ilustracao}
      <h2 className="mt-6 text-h2 font-bold">{titulo}</h2>
      {texto && <p className="mt-2 max-w-sm text-text-secondary">{texto}</p>}
      {acao && (
        <Link
          href={acao.href}
          className="mt-6 inline-flex min-h-13 items-center justify-center rounded-md bg-brand px-8 font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover"
        >
          {acao.rotulo}
        </Link>
      )}
    </section>
  );
}

/** Erro que nunca culpa o usuário e sempre oferece saída. */
export function EstadoErro({
  titulo = "Não conseguimos carregar agora",
  texto = "Verifique sua conexão e tente de novo.",
  aoTentar,
}: {
  titulo?: string;
  texto?: string;
  aoTentar?: () => void;
}) {
  return (
    <section role="alert" className="flex flex-col items-center px-6 py-10 text-center">
      <h2 className="text-h3 font-bold">{titulo}</h2>
      <p className="mt-2 text-text-secondary">{texto}</p>
      {aoTentar && (
        <button
          type="button"
          onClick={aoTentar}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong px-5 font-semibold"
        >
          <RotateCw size={18} aria-hidden="true" /> Tentar de novo
        </button>
      )}
    </section>
  );
}

export function FaixaOffline() {
  return (
    <p role="status" className="flex items-center justify-center gap-2 bg-warning-bg px-4 py-2 text-caption text-warning">
      <WifiOff size={16} aria-hidden="true" /> Você está offline. Mostrando o que já foi carregado.
    </p>
  );
}
