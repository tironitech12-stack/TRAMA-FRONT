import Link from "next/link";
import { Botao, Campo, Logo, classeInput } from "@/componentes/ui";

export const metadata = { title: "Criar conta" };

export default function Cadastrar() {
  return (
    <main className="px-5 pt-6 pb-10">
      <div className="flex justify-center"><Logo className="text-[34px]" /></div>
      <h1 className="mt-8 text-[32px] font-extrabold">Criar conta</h1>
      <form className="mt-5 grid gap-5">
        <Campo id="email" rotulo="E-mail"><input id="email" name="email" type="email" autoComplete="email" required className={classeInput} /></Campo>
        <Campo id="senha" rotulo="Senha (mínimo 8 caracteres)"><input id="senha" name="senha" type="password" minLength={8} autoComplete="new-password" required className={classeInput} /></Campo>
        <Campo id="nasc" rotulo="Data de nascimento">
          <input id="nasc" name="nasc" type="date" required className={classeInput} />
          <p className="mt-1 text-[12px] text-muted">Usamos a data para liberar só o conteúdo adequado à sua idade.</p>
        </Campo>
        <label className="flex items-start gap-3"><input type="checkbox" required className="mt-1 size-5 accent-brand" /><span>Li e aceito os <Link href="/conta/termos" className="underline">Termos de uso</Link>.</span></label>
        <label className="flex items-start gap-3"><input type="checkbox" required className="mt-1 size-5 accent-brand" /><span>Li a <Link href="/conta/termos" className="underline">Política de privacidade</Link>.</span></label>
        <Botao type="submit">Criar conta</Botao>
        <p className="text-center text-muted">Já tem conta? <Link href="/entrar" className="font-semibold text-text underline">Entrar</Link></p>
      </form>
    </main>
  );
}
