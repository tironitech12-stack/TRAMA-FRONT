import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Play, ShoppingBag } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { Botao, Logo } from "@/componentes/ui";
import { achaNovela, formataReais, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Pagamento aprovado" };

export function generateStaticParams() {
  return novelas.map((n) => ({ slug: n.slug }));
}

async function Conteudo({ params, searchParams }: Pick<PageProps<"/pagamento/[slug]/aprovado">, "params" | "searchParams">) {
  const { slug } = await params;
  const sp = await searchParams;
  const n = achaNovela(slug);
  if (!n) notFound();
  const temporada = sp.plano !== "episodio";
  const ep = Math.min(Math.max(Number(sp.ep) || n.gratis + 1, 1), n.episodios);
  const metodo = sp.metodo === "cartao" ? "Cartão" : "Pix";
  const preco = temporada ? n.precoTemporadaCentavos : n.precoEpisodioCentavos;
  return (
    <main className="bg-[radial-gradient(ellipse_at_50%_0%,#24124f_0%,#0a0e19_55%)] px-4 pb-10 pt-5">
      <div className="flex justify-center"><Logo className="text-[36px]" /></div>
      <div role="status" className="mt-8 text-center">
        <span className="mx-auto flex size-[104px] items-center justify-center rounded-full border-[6px] border-success shadow-[0_0_30px_#22c55e80]">
          <Check size={58} strokeWidth={3} />
        </span>
        <h1 className="mt-5 text-[32px] font-extrabold leading-tight">Pagamento aprovado!</h1>
        <p className="mt-1 text-[18px] text-muted">
          {temporada ? "A temporada de " : "O episódio de "}<strong className="text-text">{n.titulo}</strong> foi desbloqueada.
        </p>
      </div>
      <section className="mt-6 flex gap-4 rounded-3xl border border-border bg-surface p-3" aria-label="Compra">
        <Image src={n.capa} alt={`Capa de ${n.titulo}`} width={180} height={180} className="size-[140px] shrink-0 rounded-2xl object-cover" />
        <div className="flex flex-col justify-center gap-2">
          <h2 className="text-[24px] font-bold leading-7">{n.titulo}</h2>
          <span className="w-fit rounded-xl border border-brand px-3 py-1 text-[17px] font-semibold text-[#b79cff]">{temporada ? "Temporada completa" : `Episódio ${String(ep).padStart(2, "0")}`}</span>
          <p className="text-[18px] text-muted">{formataReais(preco)} • {metodo}</p>
          <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-success-bg px-3 py-1 text-[16px] font-semibold text-success"><Check size={16} /> Pago</span>
        </div>
      </section>
      <div className="mt-6 grid gap-3">
        <Botao href={`/assistir/${n.slug}/${temporada ? n.gratis + 1 : ep}`}><Play size={22} fill="white" /> Continuar assistindo</Botao>
        <Botao href="/conta/compras" variante="contorno"><ShoppingBag size={22} /> Ver minhas compras</Botao>
      </div>
    </main>
  );
}

export default function Aprovado(props: PageProps<"/pagamento/[slug]/aprovado">) {
  return <Aguarde><Conteudo params={props.params} searchParams={props.searchParams} /></Aguarde>;
}
