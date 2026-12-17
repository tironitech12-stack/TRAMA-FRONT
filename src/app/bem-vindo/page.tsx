import Image from "next/image";
import Link from "next/link";
import { Botao, Logo } from "@/componentes/ui";

export const metadata = { title: "Bem-vindo" };

export default function BemVindo() {
  return (
    <main className="relative flex min-h-dvh flex-col">
      <div className="relative h-[62dvh] min-h-[420px]">
        <Image src="/img/hero-feira.jpg" alt="Zé Limão e a Tomate discutindo na feira" fill priority sizes="480px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-bg" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-4">
          <span className="w-10" />
          <Logo className="text-[32px]" />
          <Link href="/" className="flex min-h-11 items-center text-[15px] font-semibold">Pular</Link>
        </div>
      </div>
      <div className="-mt-14 flex flex-1 flex-col items-center px-6 text-center">
        <h1 className="text-[34px] font-extrabold leading-[40px]">Sua próxima novela começa aqui.</h1>
        <p className="mt-3 max-w-[320px] text-[18px] leading-7 text-white/80">
          Histórias rápidas, personagens inesquecíveis e novos episódios todos os dias.
        </p>
        <div className="mt-5 flex gap-2" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-brand" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="mt-6 w-full">
          <Botao href="/cadastrar">Começar</Botao>
        </div>
        <Link href="/entrar" className="mt-4 flex min-h-11 items-center text-[17px] text-white/80">Já tenho conta</Link>
      </div>
    </main>
  );
}
