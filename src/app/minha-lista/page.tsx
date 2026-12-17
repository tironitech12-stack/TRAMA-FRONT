import Image from "next/image";
import { Play } from "lucide-react";
import { Botao, Logo } from "@/componentes/ui";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "Minha lista" };

export default function MinhaLista() {
  return (
    <main>
      <header className="border-b border-border">
        <div className="relative flex min-h-16 items-center justify-center">
          <Link href="/conta" aria-label="Voltar" className="absolute left-2 flex size-11 items-center justify-center"><ArrowLeft size={28} /></Link>
          <Logo className="text-[34px]" />
        </div>
      </header>
      <h1 className="px-4 pt-3 text-[34px] font-extrabold">Minha lista</h1>
      <Image src="/img/lista-vazia.jpg" alt="Zé Limão espiando atrás de um marcador roxo numa estante" width={1043} height={542} priority className="mt-3 w-full" />
      <div className="px-5 pt-8 text-center">
        <h2 className="text-[32px] font-extrabold leading-9">Sua lista ainda está vazia</h2>
        <p className="mx-auto mt-3 max-w-[300px] text-[19px] leading-7 text-muted">Salve suas novelas favoritas para continuar de onde parou.</p>
        <Botao href="/descobrir" className="mt-8"><Play size={22} fill="white" /> Explorar novelas</Botao>
      </div>
    </main>
  );
}
