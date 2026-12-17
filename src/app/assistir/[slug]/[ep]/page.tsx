import { notFound } from "next/navigation";
import { Aguarde } from "@/componentes/Aguarde";
import { Player } from "@/componentes/Player";
import { achaNovela, formataReais, novelas, tituloEpisodio } from "@/lib/mocks/dados";

export const metadata = { title: "Assistir" };

export function generateStaticParams() {
  return novelas.flatMap((n) => Array.from({ length: Math.min(n.episodios, 12) }, (_, i) => ({ slug: n.slug, ep: String(i + 1) })));
}

async function Conteudo({ params }: Pick<PageProps<"/assistir/[slug]/[ep]">, "params">) {
  const { slug, ep } = await params;
  const n = achaNovela(slug);
  const num = Number(ep);
  if (!n || !Number.isInteger(num) || num < 1 || num > n.episodios) notFound();
  return (
    <main>
      <Player
        key={`${slug}-${num}`}
        slug={n.slug}
        titulo={n.titulo}
        tituloEp={tituloEpisodio(n, num)}
        ep={num}
        total={n.episodios}
        gratis={n.gratis}
        precoEp={formataReais(n.precoEpisodioCentavos)}
        precoTemporada={formataReais(n.precoTemporadaCentavos)}
        imagem={n.capa}
        idade={n.classificacao}
      />
    </main>
  );
}

export default function Assistir(props: PageProps<"/assistir/[slug]/[ep]">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
