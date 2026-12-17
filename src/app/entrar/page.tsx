import Link from "next/link";
import { Botao, TopoPagina } from "@/componentes/ui";

export const metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <main>
      <TopoPagina titulo="Entrar" voltar="/" />
      <form className="grid gap-4 px-4 pt-5">
        <div>
          <label htmlFor="email" className="mb-1 block text-[13px] text-muted">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="min-h-11 w-full rounded-xl border border-border bg-surface-2 px-4" />
        </div>
        <div>
          <label htmlFor="senha" className="mb-1 block text-[13px] text-muted">Senha</label>
          <input id="senha" name="senha" type="password" autoComplete="current-password" required className="min-h-11 w-full rounded-xl border border-border bg-surface-2 px-4" />
        </div>
        <Botao type="submit">Entrar</Botao>
        <p className="text-center text-muted">
          Ainda não tem conta? <Link href="/cadastrar" className="font-semibold text-text underline">Cadastre-se</Link>
        </p>
      </form>
    </main>
  );
}
