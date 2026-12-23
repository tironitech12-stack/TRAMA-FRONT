import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { Botao, Campo, Logo } from "@/componentes/ui";

export const metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <main className="px-5 pt-6">
      <div className="flex justify-center"><Logo className="text-[34px]" /></div>
      <h1 className="mt-10 text-[32px] font-extrabold">Entrar</h1>
      <p className="mt-1 text-muted">Que bom ter você de volta.</p>
      <form className="mt-6 grid gap-5">
        <Campo id="email" rotulo="E-mail">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input id="email" name="email" type="email" autoComplete="email" required placeholder="mariana@email.com" className="min-h-14 w-full rounded-xl border border-border bg-surface-2 pl-12 pr-4 text-[17px]" />
          </div>
        </Campo>
        <Campo id="senha" rotulo="Senha">
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input id="senha" name="senha" type="password" autoComplete="current-password" required className="min-h-14 w-full rounded-xl border border-border bg-surface-2 pl-12 pr-4 text-[17px]" />
          </div>
        </Campo>
        <Link href="/recuperar" className="-mt-2 text-right text-[15px] font-semibold text-brand-text">Esqueceu a senha?</Link>
        <Botao type="submit">Entrar</Botao>
        <p className="text-center text-muted">
          Ainda não tem conta? <Link href="/cadastrar" className="font-semibold text-text underline">Cadastre-se</Link>
        </p>
      </form>
    </main>
  );
}
