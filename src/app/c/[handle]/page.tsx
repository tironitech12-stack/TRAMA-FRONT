import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Botao, CartaoNovela, TopoPagina } from "@/componentes/ui";
import { formataNumero, novelas } from "@/lib/mocks/dados";

async function Canal({ params }: PageProps<"/c/[handle]">) {
  const { handle } = await params;
  const lista = novelas.filter((n) => n.criador.handle === handle);
  if (lista.length === 0) notFound();
  const c = lista[0].criador;
  return (
    <main>
      <TopoPagina titulo={c.nome} voltar="/" />
      <div className="px-4 pt-4">
        <p className="text-muted">
          @{c.handle} · {formataNumero(lista[0].seguidores)} seguidores
        </p>
        <Botao variante="secundario" className="mt-3">
          Seguir
        </Botao>
        <ul className="mt-5 grid grid-cols-3 gap-3 pb-6">
          {lista.map((n) => (
            <li key={n.slug}>
              <CartaoNovela novela={n} largura="w-full" />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default function Pagina(props: PageProps<"/c/[handle]">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Carregando…</p>}>
      <Canal {...props} />
    </Suspense>
  );
}

export function generateStaticParams() {
  return [...new Set(novelas.map((n) => n.criador.handle))].map((handle) => ({ handle }));
}
