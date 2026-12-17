import Link from "next/link";
import { Botao, TopoPagina } from "@/componentes/ui";

export const metadata = { title: "Criar conta" };

const campo = "min-h-11 w-full rounded-xl border border-border bg-surface-2 px-4";

export default function Cadastrar() {
  return (
    <main>
      <TopoPagina titulo="Criar conta" voltar="/" />
      <form className="grid gap-4 px-4 pt-5">
        <div>
          <label htmlFor="email" className="mb-1 block text-[13px] text-muted">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={campo} />
        </div>
        <div>
          <label htmlFor="senha" className="mb-1 block text-[13px] text-muted">Senha (mínimo 8 caracteres)</label>
          <input id="senha" name="senha" type="password" minLength={8} autoComplete="new-password" required className={campo} />
        </div>
        <div>
          <label htmlFor="nasc" className="mb-1 block text-[13px] text-muted">Data de nascimento</label>
          <input id="nasc" name="nasc" type="date" required className={campo} />
          <p className="mt-1 text-[11px] text-muted">Usamos a data para liberar apenas o conteúdo adequado à sua idade.</p>
        </div>
        <label className="flex items-start gap-3">
          <input type="checkbox" required className="mt-1 size-5" />
          <span>
            Li e aceito os <Link href="/legal/termos" className="underline">Termos de uso</Link>.
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" required className="mt-1 size-5" />
          <span>
            Li a <Link href="/legal/privacidade" className="underline">Política de privacidade</Link>.
          </span>
        </label>
        <Botao type="submit">Criar conta</Botao>
        <p className="text-center text-muted">
          Já tem conta? <Link href="/entrar" className="font-semibold text-text underline">Entrar</Link>
        </p>
      </form>
    </main>
  );
}
