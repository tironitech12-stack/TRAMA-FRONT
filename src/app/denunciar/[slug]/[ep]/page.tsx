import Image from "next/image";
import { notFound } from "next/navigation";
import { Aguarde } from "@/componentes/Aguarde";
import { FormDenuncia } from "@/componentes/FormDenuncia";
import { Cabecalho } from "@/componentes/ui";
import { achaNovela, novelas, pad2, tituloEpisodio } from "@/lib/mocks/dados";

export const metadata = { title: "Denunciar episódio" };

export function generateStaticParams() {
  return novelas.flatMap((n) => Array.from({ length: Math.min(n.episodios, 12) }, (_, i) => ({ slug: n.slug, ep: String(i + 1) })));
}

async function Conteudo({ params }: Pick<PageProps<"/denunciar/[slug]/[ep]">, "params">) {
  const { slug, ep } = await params;
  const n = achaNovela(slug);
  const num = Number(ep);
  if (!n || !Number.isInteger(num) || num < 1 || num > n.episodios) notFound();
  return (
    <main>
      <Cabecalho titulo="Denunciar episódio" voltar={`/assistir/${slug}/${num}`} />
      <section className="mx-4 mt-4 flex gap-3 rounded-2xl border border-border bg-surface p-2" aria-label="Episódio denunciado">
        <Image src={n.wide} alt="" width={327} height={136} className="h-[104px] w-[44%] rounded-xl object-cover" />
        <div className="py-2">
          <h2 className="text-[22px] font-bold leading-7">{n.titulo}</h2>
          <p className="text-[16px] text-muted">Ep. {pad2(num)} • {tituloEpisodio(n, num)}</p>
        </div>
      </section>
      <FormDenuncia voltar={`/assistir/${slug}/${num}`} />
    </main>
  );
}

export default function Denunciar(props: PageProps<"/denunciar/[slug]/[ep]">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
