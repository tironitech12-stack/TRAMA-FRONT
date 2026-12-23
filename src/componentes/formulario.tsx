"use client";

import Link from "next/link";
import { forwardRef, useId, useState } from "react";
import { ArrowLeft, CircleAlert, Eye, EyeOff, Info, type LucideIcon } from "lucide-react";
import { Logo } from "./ui";
import { forcaSenha } from "@/lib/formularios/conta";

/**
 * Peças dos formulários de conta (01 §4: Input, Input password, ConsentCheckbox,
 * PasswordStrength, InfoCallout, AppHeader focus). Rótulo sempre visível, erro abaixo
 * do campo ligado por aria-describedby, alvo de toque ≥ 44px.
 */

/** Cabeçalho das telas de entrada: ← + logo centralizado (modelo 03). */
export function CabecalhoFoco({ voltar, direita }: { voltar?: string; direita?: React.ReactNode }) {
  return (
    <header className="relative flex min-h-14 items-center justify-center px-4">
      {voltar && (
        <Link href={voltar} aria-label="Voltar" className="absolute left-2 flex size-11 items-center justify-center">
          <ArrowLeft size={26} />
        </Link>
      )}
      <Logo className="text-[30px]" />
      {direita && <div className="absolute right-3">{direita}</div>}
    </header>
  );
}

type CampoProps = React.InputHTMLAttributes<HTMLInputElement> & {
  rotulo: string;
  erro?: string;
  ajuda?: React.ReactNode;
  Icone?: LucideIcon;
};

const classeCampo = (erro?: string, comIcone?: boolean) =>
  `min-h-13 w-full rounded-md border bg-surface px-4 text-[16px] text-text placeholder:text-muted disabled:opacity-50 ${
    comIcone ? "pl-12" : ""
  } ${erro ? "border-danger" : "border-border-strong focus:border-brand-text"}`;

export const CampoTexto = forwardRef<HTMLInputElement, CampoProps>(function CampoTexto(
  { rotulo, erro, ajuda, Icone, id, className = "", ...resto },
  ref,
) {
  const auto = useId();
  const idCampo = id ?? auto;
  const idErro = `${idCampo}-erro`;
  const idAjuda = `${idCampo}-ajuda`;
  return (
    <div className={className}>
      <label htmlFor={idCampo} className="mb-1.5 block text-[15px] font-semibold">
        {rotulo}
      </label>
      <div className="relative">
        {Icone && <Icone aria-hidden="true" size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />}
        <input
          ref={ref}
          id={idCampo}
          aria-invalid={erro ? true : undefined}
          aria-describedby={[erro && idErro, ajuda && idAjuda].filter(Boolean).join(" ") || undefined}
          className={classeCampo(erro, !!Icone)}
          {...resto}
        />
      </div>
      {ajuda && !erro && (
        <p id={idAjuda} className="mt-1.5 text-caption text-text-secondary">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={idErro} className="mt-1.5 flex items-start gap-1.5 text-caption text-danger">
          <CircleAlert size={16} aria-hidden="true" className="mt-px shrink-0" /> {erro}
        </p>
      )}
    </div>
  );
});

export const CampoSenha = forwardRef<HTMLInputElement, Omit<CampoProps, "type"> & { mostrarForca?: boolean; valor?: string }>(
  function CampoSenha({ rotulo, erro, ajuda, Icone, id, mostrarForca, valor = "", className = "", ...resto }, ref) {
    const auto = useId();
    const idCampo = id ?? auto;
    const [visivel, setVisivel] = useState(false);
    const nivel = forcaSenha(valor);
    return (
      <div className={className}>
        <label htmlFor={idCampo} className="mb-1.5 block text-[15px] font-semibold">
          {rotulo}
        </label>
        <div className="relative">
          {Icone && <Icone aria-hidden="true" size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />}
          <input
            ref={ref}
            id={idCampo}
            type={visivel ? "text" : "password"}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `${idCampo}-erro` : ajuda ? `${idCampo}-ajuda` : undefined}
            className={`${classeCampo(erro, !!Icone)} pr-12`}
            {...resto}
          />
          <button
            type="button"
            onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
            aria-pressed={visivel}
            className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center text-text-secondary"
          >
            {visivel ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {mostrarForca && valor && (
          <div className="mt-2 flex items-center gap-2" aria-live="polite">
            <div className="flex flex-1 gap-1" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 flex-1 rounded-full ${
                    n <= nivel ? (nivel === 1 ? "bg-danger" : nivel === 2 ? "bg-warning" : "bg-success") : "bg-surface-3"
                  }`}
                />
              ))}
            </div>
            <span className="text-caption text-text-secondary">{["", "Fraca", "Boa", "Forte"][nivel]}</span>
          </div>
        )}
        {ajuda && !erro && (
          <p id={`${idCampo}-ajuda`} className="mt-1.5 text-caption text-text-secondary">
            {ajuda}
          </p>
        )}
        {erro && (
          <p id={`${idCampo}-erro`} className="mt-1.5 flex items-start gap-1.5 text-caption text-danger">
            <CircleAlert size={16} aria-hidden="true" className="mt-px shrink-0" /> {erro}
          </p>
        )}
      </div>
    );
  },
);

/** Consentimento: nunca vem marcado por padrão (LGPD). */
export const CaixaConsentimento = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { children: React.ReactNode; erro?: string }
>(function CaixaConsentimento({ children, erro, id, ...resto }, ref) {
  const auto = useId();
  const idCampo = id ?? auto;
  return (
    <div>
      <label htmlFor={idCampo} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
        <input
          ref={ref}
          id={idCampo}
          type="checkbox"
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${idCampo}-erro` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-[var(--brand)]"
          {...resto}
        />
        <span className="text-[15px] leading-6 text-text-secondary">{children}</span>
      </label>
      {erro && (
        <p id={`${idCampo}-erro`} className="ml-8 flex items-start gap-1.5 text-caption text-danger">
          <CircleAlert size={16} aria-hidden="true" className="mt-px shrink-0" /> {erro}
        </p>
      )}
    </div>
  );
});

export function Aviso({ tipo = "erro", children }: { tipo?: "erro" | "info"; children: React.ReactNode }) {
  const erro = tipo === "erro";
  return (
    <div
      role={erro ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-md border p-3 text-[15px] ${
        erro ? "border-danger/40 bg-danger-bg text-text" : "border-brand/40 bg-brand-soft text-text"
      }`}
    >
      {erro ? (
        <CircleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
      ) : (
        <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-text" />
      )}
      <div>{children}</div>
    </div>
  );
}

/** Botão de envio: nunca fica desabilitado por validação, só enquanto envia. */
export function BotaoEnviar({
  enviando,
  textoEnviando,
  children,
  className = "",
  ...resto
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { enviando?: boolean; textoEnviando?: string }) {
  return (
    <button
      type="submit"
      disabled={enviando || resto.disabled}
      aria-busy={enviando || undefined}
      className={`inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-md bg-brand px-5 font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-60 ${className}`}
      {...resto}
    >
      {enviando && <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {enviando ? textoEnviando ?? children : children}
    </button>
  );
}

export function Divisor({ texto = "ou" }: { texto?: string }) {
  return (
    <div className="flex items-center gap-3 text-caption text-muted" role="separator" aria-label={texto}>
      <span className="h-px flex-1 bg-border" /> {texto} <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Ilustrações de linha roxa (padrão do modelo 03). */
export function IlustracaoLinha({ tipo }: { tipo: "envelope-chave" | "envelope-ok" | "cadeado" | "escudo" }) {
  const comum = {
    width: 132,
    height: 132,
    viewBox: "0 0 150 150",
    fill: "none",
    stroke: "var(--brand-text)",
    strokeWidth: 6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (tipo === "envelope-chave")
    return (
      <svg {...comum}>
        <rect x="22" y="42" width="84" height="64" rx="10" />
        <path d="M26 48l38 32 38-32" />
        <circle cx="112" cy="92" r="11" />
        <path d="M104 100l-22 24m10-8l8 8m-18-2l8 8" />
        <path d="M112 24l-4 12m16-6l-8 8m22 0l-10 2" />
      </svg>
    );
  if (tipo === "envelope-ok")
    return (
      <svg {...comum}>
        <rect x="22" y="42" width="84" height="64" rx="10" />
        <path d="M26 48l38 32 38-32" />
        <circle cx="110" cy="100" r="20" stroke="var(--success)" />
        <path d="M100 100l7 7 13-14" stroke="var(--success)" />
      </svg>
    );
  if (tipo === "cadeado")
    return (
      <svg {...comum}>
        <rect x="35" y="66" width="80" height="60" rx="12" />
        <path d="M52 66V50a23 23 0 0146 0v16" />
        <circle cx="75" cy="94" r="7" />
        <path d="M75 101v10" />
      </svg>
    );
  return (
    <svg {...comum}>
      <path d="M75 20l44 16v32c0 30-19 52-44 62-25-10-44-32-44-62V36z" />
      <path d="M57 76l13 13 25-27" />
    </svg>
  );
}
