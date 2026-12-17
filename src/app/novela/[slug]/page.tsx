import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Botao, Capa, SeloIA, SeloIdade, TopoPagina } from "@/componentes/ui";
import { achaNovela, formataNumero, formataReais, novelas } from "@/lib/mocks/dados";

export async function generateMetadata({ params }: PageProps<"/novela/[slug]">) {
  const { slug } = await params;
  return { title: achaNovela(slug)?.titulo ?? "Novela" };
}

async function PaginaNovela({ params }: PageProps<"/novela/[slug]">) {
  const { slug } = await params;
  const n = achaNovela(slug);
  if (!n) notFound();
  const pagos = n.episodios - n.gratis;
  return (
    <main>
      <TopoPagina titulo={n.titulo} voltar="/" />
      <div className="px-4 pt-4">
        <div className="flex gap-4">
          <Capa novela={n} className="w-32 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <SeloIdade valor={n.classificacao} />
              <SeloIA />
            </div>
            <p className="mt-2 text-[13px] text-muted">
              {n.genero} · {n.episodios} episódios · {formataNumero(n.visualizacoes)} visualizações
            </p>
            <Link href={`/c/${n.criador.handle}`} className="mt-1 block text-[13px] underline">
              por {n.criador.nome}
            </Link>
          </div>
        </div>

        <p className="mt-4">{n.sinopse}</p>

        <div className="mt-4 flex gap-2">
          <Botao href={`/assistir/${n.slug}/1`} className="flex-1">
            Assistir episódio 1
          </Botao>
          <Botao variante="secundario" aria-label="Salvar na minha lista">
            Salvar
          </Botao>
        </div>

        <section aria-labelledby="preco" className="mt-5 rounded-xl border border-border bg-surface p-4">
          <h2 id="preco" className="text-base font-bold">
            Como assistir
          </h2>
          <p className="mt-1 text-muted">
            Episódios 1 a {n.gratis} são grátis. Os outros {pagos} custam{" "}
            <strong className="text-text">{formataReais(n.precoEpisodioCentavos)}</strong> cada, ou{" "}
            <strong className="text-text">{formataReais(n.precoRestantesCentavos)}</strong> pelos episódios que faltam.
            Com o Premium você assiste a tudo.
          </p>
        </section>

        <section aria-labelledby="elenco" className="mt-5">
          <h2 id="elenco" className="mb-2 text-xl font-bold">
            Elenco
          </h2>
          <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
            {n.elenco.map((p) => (
              <li key={p.nome} className="px-4 py-3">
                <p className="font-semibold">{p.nome}</p>
                <p className="text-[13px] text-muted">{p.papel} · personagem criado por IA</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="eps" className="mt-5 pb-6">
          <h2 id="eps" className="mb-2 text-xl font-bold">
            Episódios
          </h2>
          <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
            {Array.from({ length: n.episodios }, (_, i) => i + 1).map((ep) => {
              const gratis = ep <= n.gratis;
              return (
                <li key={ep}>
                  <Link href={`/assistir/${n.slug}/${ep}`} className="flex min-h-14 items-center justify-between px-4">
                    <span>Episódio {ep}</span>
                    <span className={`text-[13px] font-semibold ${gratis ? "text-success" : "text-muted"}`}>
                      {gratis ? "Grátis" : formataReais(n.precoEpisodioCentavos)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}

export default function Pagina(props: PageProps<"/novela/[slug]">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Carregando…</p>}>
      <PaginaNovela {...props} />
    </Suspense>
  );
}

export function generateStaticParams() {
  return novelas.map((n) => ({ slug: n.slug }));
}
