import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { EpisodiosSerie } from "@/componentes/EpisodiosSerie";
import { SeloIA, SeloIdade } from "@/componentes/ui";
import { achaNovela, formataReais, novelas } from "@/lib/mocks/dados";

export function generateStaticParams() {
  return novelas.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/novela/[slug]">) {
  const { slug } = await params;
  return { title: achaNovela(slug)?.titulo ?? "Série" };
}

async function Conteudo({ params }: Pick<PageProps<"/novela/[slug]">, "params">) {
  const { slug } = await params;
  const n = achaNovela(slug);
  if (!n) notFound();
  return (
    <main>
      <header className="border-b border-border">
        <div className="flex items-center gap-3 px-2 py-3">
          <Link href="/descobrir" aria-label="Voltar" className="flex size-11 items-center justify-center"><ArrowLeft size={26} /></Link>
          <Image src={n.capa} alt={`Capa de ${n.titulo}`} width={96} height={96} className="size-[68px] rounded-xl object-cover" />
          <div className="min-w-0">
            <h1 className="truncate text-[26px] font-bold leading-8">{n.titulo}</h1>
            <span className="inline-block rounded-md bg-brand/80 px-2 py-0.5 text-[13px] font-semibold">Série em andamento</span>
            <p className="mt-1 truncate text-[14px] text-muted">{n.tags.join(" • ")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 pb-3">
          <SeloIdade valor={n.classificacao} />
          <SeloIA />
          <Link href={`/c/${n.criador.handle}`} className="ml-1 text-[14px] text-muted underline">{n.criador.nome}</Link>
        </div>
      </header>
      <EpisodiosSerie
        slug={n.slug}
        titulo={n.titulo}
        wide={n.wide}
        total={n.episodios}
        gratis={n.gratis}
        sinopse={n.sinopse}
        precoEp={formataReais(n.precoEpisodioCentavos)}
        precoTemporada={formataReais(n.precoTemporadaCentavos)}
        titulos={n.titulosEpisodios}
        relacionados={novelas.filter((o) => o.slug !== n.slug).slice(0, 3).map((o) => ({ slug: o.slug, titulo: o.titulo, wide: o.wide, genero: o.genero }))}
      />
    </main>
  );
}

export default function PaginaNovela(props: PageProps<"/novela/[slug]">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
