import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { Botao, Campo, Logo } from "@/componentes/ui";

export const metadata = { title: "Recuperar senha" };

export default function Recuperar() {
  return (
    <main className="px-5 pt-4">
      <div className="relative flex min-h-12 items-center justify-center">
        <Link href="/entrar" aria-label="Voltar" className="absolute left-[-8px] flex size-11 items-center justify-center"><ArrowLeft size={28} /></Link>
        <Logo className="text-[34px]" />
      </div>
      <div className="mt-14 flex justify-center">
        <svg width="150" height="150" viewBox="0 0 150 150" fill="none" stroke="#7f46f5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="22" y="42" width="84" height="64" rx="10" />
          <path d="M26 48l38 32 38-32" />
          <circle cx="112" cy="92" r="11" />
          <path d="M104 100l-22 24m10-8l8 8m-18-2l8 8" />
          <path d="M112 24l-4 12m16-6l-8 8m22-0l-10 2" />
        </svg>
      </div>
      <h1 className="mt-6 text-center text-[36px] font-extrabold leading-10">Esqueceu a senha?</h1>
      <p className="mx-auto mt-3 max-w-[320px] text-center text-[19px] leading-7 text-muted">Informe o e-mail da sua conta para receber um link de recuperação.</p>
      <form className="mt-8 grid gap-6">
        <Campo id="email" rotulo="E-mail">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={22} />
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="mariana@email.com" className="min-h-14 w-full rounded-xl border border-border bg-surface-2 pl-12 pr-4 text-[19px]" />
          </div>
        </Campo>
        <Botao type="submit">Enviar link de recuperação</Botao>
        <Link href="/entrar" className="flex min-h-11 items-center justify-center text-[19px]">Voltar para o login</Link>
      </form>
    </main>
  );
}
