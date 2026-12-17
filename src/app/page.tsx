import Link from "next/link";
import { Carrossel, Capa, SeloIA, SeloIdade, Botao } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export default function Inicio() {
  const destaque = novelas[0];
  return (
    <main>
      <header className="flex items-center justify-between px-4 pt-4">
        <p className="font-display text-2xl font-extrabold tracking-tight text-brand">TRAMA</p>
        <Link href="/buscar" aria-label="Buscar" className="flex size-11 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M11 4a7 7 0 1 0 4.2 12.6l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0 0 11 4z" />
          </svg>
        </Link>
      </header>

      <section aria-label="Destaque" className="mt-3 px-4">
        <Link href={`/novela/${destaque.slug}`} className="block">
          <Capa novela={destaque} className="!aspect-[4/5] w-full" />
        </Link>
        <div className="mt-3 flex items-center gap-2">
          <SeloIdade valor={destaque.classificacao} />
          <SeloIA />
          <span className="text-[13px] text-muted">{destaque.genero}</span>
        </div>
        <p className="mt-2 line-clamp-2 text-muted">{destaque.sinopse}</p>
        <div className="mt-3 flex gap-2">
          <Botao href={`/assistir/${destaque.slug}/1`} className="flex-1">
            Assistir episódio 1
          </Botao>
          <Botao href={`/novela/${destaque.slug}`} variante="secundario">
            Detalhes
          </Botao>
        </div>
      </section>

      <Carrossel titulo="Em alta" novelas={novelas.filter((n) => n.emAlta)} verTudo="/explorar" />
      <Carrossel titulo="Novas estreias" novelas={novelas.filter((n) => n.nova)} verTudo="/explorar" />
      <Carrossel titulo="Romance" novelas={novelas.filter((n) => n.genero === "Romance")} />
      <Carrossel titulo="Drama e suspense" novelas={novelas.filter((n) => ["Drama", "Suspense"].includes(n.genero))} />
    </main>
  );
}
