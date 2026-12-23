import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Clapperboard, EllipsisVertical, Paperclip, Play, Send } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { Logo } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Mensagens" };

export function generateStaticParams() {
  return [...new Set(novelas.map((n) => n.criador.handle))].map((handle) => ({ handle }));
}

async function Conteudo({ params }: Pick<PageProps<"/c/[handle]/mensagens">, "params">) {
  const { handle } = await params;
  const c = novelas.find((n) => n.criador.handle === handle)?.criador;
  if (!c) notFound();
  const meu = "max-w-[78%] self-end rounded-3xl rounded-br-md bg-brand px-4 py-3 text-[18px]";
  const dele = "max-w-[78%] rounded-3xl rounded-bl-md bg-surface-2 px-4 py-3 text-[18px]";
  return (
    <main className="flex min-h-[calc(100dvh-84px)] flex-col">
      <div className="flex justify-center border-b border-border py-3"><Logo className="text-[30px]" /></div>
      <header className="flex items-center gap-2 border-b border-border px-2 py-3">
        <Link href={`/c/${handle}`} aria-label="Voltar" className="flex size-11 items-center justify-center"><ArrowLeft size={26} /></Link>
        <Image src={c.avatar} alt="" width={80} height={80} className="size-14 rounded-full object-cover" />
        <div className="flex-1">
          <p className="flex items-center gap-1 text-[20px] font-bold">{c.nome}{c.verificado && <BadgeCheck size={20} className="text-brand-text" aria-label="Verificado" />}</p>
          <p className="text-muted">Criador</p>
        </div>
        <button aria-label="Mais opções" className="flex size-11 items-center justify-center"><EllipsisVertical size={26} /></button>
      </header>
      <div className="flex flex-1 flex-col gap-3 px-3 py-4">
        <p className="flex items-center gap-3 text-center text-[16px] text-muted"><span className="h-px flex-1 bg-border" />Hoje<span className="h-px flex-1 bg-border" /></p>
        <p className={meu}>Oi! Quando sai o próximo episódio da feira? 😂 <span className="ml-2 text-[12px] text-white/70">14:26</span></p>
        <div className="flex items-end gap-2">
          <Image src={c.avatar} alt="" width={40} height={40} className="size-9 rounded-full object-cover" />
          <p className={dele}>Amanhã às 19h! O Zé Limão se meteu em outra confusão. <span className="ml-1 text-[12px] text-muted">14:29</span></p>
        </div>
        <div className="flex items-end gap-2">
          <Image src={c.avatar} alt="" width={40} height={40} className="size-9 rounded-full object-cover" />
          <div className="w-[82%] overflow-hidden rounded-3xl border border-border bg-surface-2">
            <div className="relative">
              <Image src="/img/teaser-feira.jpg" alt="Teaser do episódio 9" width={808} height={350} className="aspect-[16/8] w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center"><span className="flex size-14 items-center justify-center rounded-full border-2 border-white bg-black/50"><Play size={26} fill="white" /></span></span>
            </div>
            <p className="flex items-center gap-3 px-4 py-3 text-[18px]"><Clapperboard size={22} /> Ep. 09 • Teaser <span className="ml-auto">00:15</span></p>
          </div>
        </div>
        <p className={meu}>Vou estar aqui! <span className="ml-2 text-[12px] text-white/70">14:32 ✓✓</span></p>
      </div>
      <form className="mx-3 mb-3 flex items-center gap-2 rounded-3xl border border-border bg-surface p-2">
        <button type="button" aria-label="Anexar" className="flex size-11 items-center justify-center text-muted"><Paperclip size={24} /></button>
        <label htmlFor="msg" className="sr-only">Mensagem</label>
        <input id="msg" placeholder="Digite uma mensagem..." className="min-h-12 flex-1 rounded-full bg-surface-2 px-4 text-[17px] placeholder:text-muted" />
        <button type="submit" aria-label="Enviar" className="flex size-12 items-center justify-center rounded-full bg-brand"><Send size={22} /></button>
      </form>
    </main>
  );
}

export default function Mensagens(props: PageProps<"/c/[handle]/mensagens">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
