import Link from "next/link";
import { Bell, ChevronRight, CircleHelp, CreditCard, FileText, Globe, Lock, LogOut, MessageCircle, Play, ShieldCheck, ShoppingCart, Captions, UserRound, Compass } from "lucide-react";
import { Logo } from "@/componentes/ui";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "Configurações" };

const grupos: { titulo: string; itens: { rotulo: string; Icone: typeof Bell; href: string }[] }[] = [
  { titulo: "Conta", itens: [{ rotulo: "Editar perfil", Icone: UserRound, href: "/conta" }, { rotulo: "E-mail e senha", Icone: Lock, href: "/recuperar" }, { rotulo: "Idioma", Icone: Globe, href: "/conta/configuracoes" }] },
  { titulo: "Privacidade", itens: [{ rotulo: "Conta privada", Icone: ShieldCheck, href: "/conta/configuracoes" }, { rotulo: "Quem pode enviar mensagens", Icone: MessageCircle, href: "/conta/configuracoes" }, { rotulo: "Bloqueados", Icone: Compass, href: "/conta/configuracoes" }] },
  { titulo: "Preferências", itens: [{ rotulo: "Notificações", Icone: Bell, href: "/notificacoes" }, { rotulo: "Reprodução automática", Icone: Play, href: "/conta/configuracoes" }, { rotulo: "Legendas e acessibilidade", Icone: Captions, href: "/conta/configuracoes" }] },
  { titulo: "Pagamentos", itens: [{ rotulo: "Compras", Icone: ShoppingCart, href: "/conta/compras" }, { rotulo: "Métodos de pagamento", Icone: CreditCard, href: "/conta/configuracoes" }] },
  { titulo: "Suporte", itens: [{ rotulo: "Central de ajuda", Icone: CircleHelp, href: "/conta/configuracoes" }, { rotulo: "Termos e privacidade", Icone: FileText, href: "/conta/termos" }] },
];

export default function Configuracoes() {
  return (
    <main className="pb-6">
      <div className="flex justify-center pt-4"><Logo className="text-[32px]" /></div>
      <header className="flex items-center gap-1 px-2 pt-3">
        <Link href="/conta" aria-label="Voltar" className="flex size-11 items-center justify-center"><ArrowLeft size={26} /></Link>
        <h1 className="text-[28px] font-bold">Configurações</h1>
      </header>
      {grupos.map((g) => (
        <section key={g.titulo} aria-label={g.titulo} className="mt-4 px-4">
          <h2 className="mb-2 text-[16px] font-bold uppercase tracking-wide text-muted">{g.titulo}</h2>
          <ul className="overflow-hidden rounded-2xl border border-border bg-surface">
            {g.itens.map(({ rotulo, Icone, href }) => (
              <li key={rotulo} className="border-b border-border last:border-0">
                <Link href={href} className="flex min-h-14 items-center gap-4 px-4 text-[18px] font-medium">
                  <Icone size={24} className="text-[#a78bfa]" /> <span className="flex-1">{rotulo}</span> <ChevronRight size={20} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link href="/entrar" className="mx-4 mt-5 flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-border text-[19px] font-semibold text-danger"><LogOut size={22} /> Sair da conta</Link>
    </main>
  );
}
