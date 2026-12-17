import { Suspense } from "react";
import Link from "next/link";
import { TopoPagina, CartaoNovela } from "@/componentes/ui";
import { generos, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Explorar" };

async function Explorar({ searchParams }: PageProps<"/explorar">) {
  const { genero } = await searchParams;
  const ativo = typeof genero === "string" ? genero : undefined;
  const lista = ativo ? novelas.filter((n) => n.genero === ativo) : novelas;
  return (
    <main>
      <TopoPagina titulo="Explorar" />
      <nav aria-label="Gêneros" className="sem-barra flex gap-2 overflow-x-auto px-4 py-3">
        {[undefined, ...generos].map((g) => {
          const marcado = g === ativo;
          return (
            <Link
              key={g ?? "todos"}
              href={g ? `/explorar?genero=${encodeURIComponent(g)}` : "/explorar"}
              aria-current={marcado ? "true" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-[13px] font-semibold ${marcado ? "bg-brand text-brand-fg" : "bg-surface-2 text-text ring-1 ring-border"}`}
            >
              {g ?? "Todos"}
            </Link>
          );
        })}
      </nav>
      {lista.length === 0 ? (
        <p className="px-4 py-10 text-center text-muted">Nenhuma novela neste gênero ainda.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-3 px-4 pb-6">
          {lista.map((n) => (
            <li key={n.slug}>
              <CartaoNovela novela={n} largura="w-full" />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default function Pagina(props: PageProps<"/explorar">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Carregando…</p>}>
      <Explorar {...props} />
    </Suspense>
  );
}
