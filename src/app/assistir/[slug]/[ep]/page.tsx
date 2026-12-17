import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Player } from "@/componentes/Player";
import { achaNovela, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Assistir" };

async function Assistir({ params }: PageProps<"/assistir/[slug]/[ep]">) {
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
        ep={num}
        total={n.episodios}
        gratis={n.gratis}
        precoCentavos={n.precoEpisodioCentavos}
        restantesCentavos={n.precoRestantesCentavos}
        cores={n.cores}
        idade={n.classificacao}
      />
    </main>
  );
}

export default function Pagina(props: PageProps<"/assistir/[slug]/[ep]">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Carregando…</p>}>
      <Assistir {...props} />
    </Suspense>
  );
}

export function generateStaticParams() {
  return novelas.flatMap((n) => Array.from({ length: n.episodios }, (_, i) => ({ slug: n.slug, ep: String(i + 1) })));
}
