import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { Pagamento } from "@/componentes/Pagamento";
import { Cabecalho } from "@/componentes/ui";
import { achaNovela, formataReais, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Pagamento" };

export function generateStaticParams() {
  return novelas.map((n) => ({ slug: n.slug }));
}

async function Conteudo({ params, searchParams }: Pick<PageProps<"/pagamento/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const sp = await searchParams;
  const n = achaNovela(slug);
  if (!n) notFound();
  const plano = sp.plano === "episodio" ? "episodio" : "temporada";
  const ep = Math.min(Math.max(Number(sp.ep) || n.gratis + 1, 1), n.episodios);
  const preco = plano === "temporada" ? n.precoTemporadaCentavos : n.precoEpisodioCentavos;
  return (
    <main>
      <Cabecalho titulo="Pagamento" voltar={`/novela/${slug}`} direita={<Lock className="mr-4 text-brand-text" size={26} aria-label="Ambiente seguro" />} />
      <Pagamento slug={n.slug} titulo={n.titulo} capa={n.capa} plano={plano} ep={ep} total={n.episodios} precoCentavos={preco} precoTexto={formataReais(preco)} />
    </main>
  );
}

export default function PaginaPagamento(props: PageProps<"/pagamento/[slug]">) {
  return <Aguarde><Conteudo params={props.params} searchParams={props.searchParams} /></Aguarde>;
}
