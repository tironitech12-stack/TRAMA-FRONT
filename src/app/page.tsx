import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { Cabecalho, CartaoVertical, Chip, Secao, SeloIA, SeloIdade } from "@/componentes/ui";
import { novelas, tituloEpisodio } from "@/lib/mocks/dados";

export default function Inicio() {
  const destaque = novelas[0];
  const continuar = [
    { n: novelas[0], ep: 3, pct: 55 },
    { n: novelas[1], ep: 1, pct: 70 },
  ];
  return (
    <main>
      <Cabecalho busca />
      <nav aria-label="Gêneros" className="sem-barra flex gap-2 overflow-x-auto px-4 pt-4">
        <Chip href="/" ativo>Para você</Chip>
        <Chip href="/descobrir?genero=Humor">Humor</Chip>
        <Chip href="/descobrir?genero=Drama">Drama</Chip>
        <Chip href="/descobrir?genero=Fantasia">Fantasia</Chip>
      </nav>

      <section aria-label="Destaque" className="mt-4 px-4">
        <Link href={`/novela/${destaque.slug}`} className="relative block overflow-hidden rounded-3xl border border-border">
          <Image src="/img/paywall-feira.jpg" alt={`Destaque: ${destaque.titulo}`} width={738} height={405} priority className="aspect-[2/1] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-3">
            <div className="mb-1 flex items-center gap-2">
              <SeloIdade valor={destaque.classificacao} />
              <SeloIA />
            </div>
            <h2 className="text-2xl font-extrabold">{destaque.titulo}</h2>
            <p className="line-clamp-1 text-[13px] text-white/80">{destaque.sinopse}</p>
          </div>
        </Link>
        <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
          <span className="size-2 rounded-full bg-brand" />
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
        </div>
      </section>

      <Secao titulo="Continuar assistindo">
        <ul className="grid grid-cols-2 gap-3 px-4">
          {continuar.map(({ n, ep, pct }) => (
            <li key={n.slug}>
              <Link href={`/assistir/${n.slug}/${ep}`} className="block">
                <div className="relative overflow-hidden rounded-2xl border border-border">
                  <Image src={n.wide} alt={`Continuar ${n.titulo}`} width={510} height={169} className="aspect-[16/10] w-full object-cover" />
                  <span className="absolute bottom-2 right-2 flex size-9 items-center justify-center rounded-full bg-black/60" aria-hidden="true">
                    <Play size={16} fill="white" />
                  </span>
                  <div className="absolute inset-x-3 bottom-4 h-1 rounded-full bg-white/30">
                    <div className="h-1 rounded-full bg-white" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <p className="mt-2 truncate text-[15px] font-bold">{n.titulo}</p>
                <p className="truncate text-[13px] text-muted">Ep. {ep} • {tituloEpisodio(n, ep)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Secao>

      <Secao titulo="Em alta na TRAMA" verTudo="/descobrir">
        <div className="sem-barra flex gap-3 overflow-x-auto px-4">
          {novelas.filter((n) => n.emAlta).map((n) => (
            <CartaoVertical key={n.slug} n={n} />
          ))}
        </div>
      </Secao>
    </main>
  );
}
