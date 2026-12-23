import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, MessageCircle } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { Botao, Cabecalho, LinhaNovela } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export function generateStaticParams() {
  return [...new Set(novelas.map((n) => n.criador.handle))].map((handle) => ({ handle }));
}

async function Conteudo({ params }: Pick<PageProps<"/c/[handle]">, "params">) {
  const { handle } = await params;
  const lista = novelas.filter((n) => n.criador.handle === handle);
  if (lista.length === 0) notFound();
  const c = lista[0].criador;
  return (
    <main>
      <Cabecalho titulo={c.nome} voltar="/" />
      <div className="flex items-center gap-4 px-4 pt-4">
        <Image src={c.avatar} alt={`Avatar de ${c.nome}`} width={96} height={96} className="size-20 rounded-full border-2 border-brand object-cover" />
        <div>
          <p className="flex items-center gap-1 text-[20px] font-bold">{c.nome}{c.verificado && <BadgeCheck size={20} className="text-brand-text" aria-label="Verificado" />}</p>
          <p className="text-muted">@{c.handle} • Criador</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 px-4">
        <Botao className="!min-h-12 !text-[16px]">Seguir</Botao>
        <Botao href={`/c/${c.handle}/mensagens`} variante="contorno" className="!min-h-12 !text-[16px]"><MessageCircle size={18} /> Mensagem</Botao>
      </div>
      <ul className="mt-5 grid gap-3 px-4 pb-6">
        {lista.map((n) => (<li key={n.slug}><LinhaNovela n={n} /></li>))}
      </ul>
    </main>
  );
}

export default function Canal(props: PageProps<"/c/[handle]">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
