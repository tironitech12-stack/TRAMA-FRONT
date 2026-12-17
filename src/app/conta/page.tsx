import Image from "next/image";
import Link from "next/link";
import { Bookmark, ChevronRight, Clapperboard, Settings, ShoppingBag } from "lucide-react";
import { Cabecalho } from "@/componentes/ui";

export const metadata = { title: "Perfil" };

const itens = [
  { href: "/minha-lista", rotulo: "Minha lista", Icone: Bookmark },
  { href: "/conta/compras", rotulo: "Compras", Icone: ShoppingBag },
  { href: "/studio", rotulo: "Studio do criador", Icone: Clapperboard },
  { href: "/conta/configuracoes", rotulo: "Configurações", Icone: Settings },
];

export default function Conta() {
  return (
    <main>
      <Cabecalho titulo="Perfil" />
      <div className="flex items-center gap-4 px-4 py-5">
        <Image src="/img/avatar-pomba.jpg" alt="Foto de perfil" width={96} height={96} className="size-20 rounded-full border-2 border-brand object-cover" />
        <div>
          <p className="text-[22px] font-bold">Mariana</p>
          <p className="text-muted">mariana@email.com</p>
        </div>
      </div>
      <ul className="mx-4 overflow-hidden rounded-2xl border border-border bg-surface">
        {itens.map(({ href, rotulo, Icone }) => (
          <li key={href} className="border-b border-border last:border-0">
            <Link href={href} className="flex min-h-16 items-center gap-4 px-4 text-[18px] font-medium">
              <Icone size={24} className="text-[#a78bfa]" /> <span className="flex-1">{rotulo}</span> <ChevronRight size={20} className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
