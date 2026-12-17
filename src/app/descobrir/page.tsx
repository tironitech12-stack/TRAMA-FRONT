import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { Cabecalho, Chip, LinhaNovela, Secao } from "@/componentes/ui";
import { categorias, filtrosGenero, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Descobrir" };

const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

async function Conteudo({ searchParams }: Pick<PageProps<"/descobrir">, "searchParams">) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim();
  const genero = typeof sp.genero === "string" ? sp.genero : "Todos";
  let lista = novelas;
  if (genero !== "Todos") lista = lista.filter((n) => n.genero === genero);
  if (q) lista = lista.filter((n) => norm(`${n.titulo} ${n.genero} ${n.criador.nome} ${n.sinopse}`).includes(norm(q)));
  return (
    <>
      <form role="search" className="px-4 pt-1">
        {genero !== "Todos" && <input type="hidden" name="genero" value={genero} />}
        <label htmlFor="q" className="sr-only">Buscar novelas, personagens ou criadores</label>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={22} />
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar novelas, personagens ou criadores" className="min-h-12 w-full rounded-2xl border border-border bg-transparent pl-12 pr-4 text-[16px] placeholder:text-muted" />
        </div>
      </form>
      <nav aria-label="Gêneros" className="sem-barra flex gap-2 overflow-x-auto px-4 pt-4">
        {filtrosGenero.map((g) => (
          <Chip key={g} ativo={g === genero} href={g === "Todos" ? (q ? `/descobrir?q=${encodeURIComponent(q)}` : "/descobrir") : `/descobrir?genero=${g}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
            {g}
          </Chip>
        ))}
      </nav>
      <Secao titulo={q ? `Resultados para “${q}”` : "Em alta na busca"}>
        {lista.length === 0 ? (
          <p className="px-4 py-8 text-center text-muted">Nada encontrado. Tente outro título ou gênero.</p>
        ) : (
          <ul className="grid gap-3 px-4">
            {lista.map((n) => (<li key={n.slug}><LinhaNovela n={n} /></li>))}
          </ul>
        )}
      </Secao>
      {!q && (
        <Secao titulo="Explore por categoria">
          <ul className="grid grid-cols-2 gap-3 px-4">
            {categorias.map((c) => (
              <li key={c.nome}>
                <Link href={`/descobrir?genero=${c.nome === "Comédia" ? "Humor" : c.nome === "Ficção" ? "Fantasia" : c.nome === "Aventura" ? "Surreal" : c.nome}`} className="relative block overflow-hidden rounded-2xl border border-border">
                  <Image src={c.img} alt="" width={510} height={168} className="aspect-[3/1.7] w-full object-cover" />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-display text-[26px] font-extrabold drop-shadow">{c.nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Secao>
      )}
    </>
  );
}

export default function Descobrir(props: PageProps<"/descobrir">) {
  return (
    <main>
      <Cabecalho titulo="Descobrir" />
      <Aguarde><Conteudo searchParams={props.searchParams} /></Aguarde>
    </main>
  );
}
