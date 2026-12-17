import { Suspense } from "react";
import { TopoPagina, CartaoNovela } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Buscar" };

async function Buscar({ searchParams }: PageProps<"/buscar">) {
  const { q } = await searchParams;
  const termo = (typeof q === "string" ? q : "").trim();
  const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const achadas = termo
    ? novelas.filter((n) => norm(`${n.titulo} ${n.genero} ${n.criador.nome}`).includes(norm(termo)))
    : [];
  return (
    <main>
      <TopoPagina titulo="Buscar" />
      <form role="search" className="px-4 pt-3">
        <label htmlFor="q" className="mb-1 block text-[13px] text-muted">
          Título, gênero ou criador
        </label>
        <input
          id="q"
          name="q"
          defaultValue={termo}
          type="search"
          className="min-h-11 w-full rounded-xl border border-border bg-surface-2 px-4 text-text placeholder:text-muted"
          placeholder="Ex.: herdeira"
        />
      </form>
      {termo === "" ? (
        <p className="px-4 py-10 text-center text-muted">Digite para procurar novelas.</p>
      ) : achadas.length === 0 ? (
        <p className="px-4 py-10 text-center text-muted">
          Nada encontrado para “{termo}”. Tente outro título ou veja Explorar.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-3 px-4 py-4">
          {achadas.map((n) => (
            <li key={n.slug}>
              <CartaoNovela novela={n} largura="w-full" />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default function Pagina(props: PageProps<"/buscar">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Carregando…</p>}>
      <Buscar {...props} />
    </Suspense>
  );
}
