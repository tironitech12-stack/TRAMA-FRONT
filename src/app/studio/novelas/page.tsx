import Image from "next/image";
import Link from "next/link";
import { CabecalhoStudio, Botao } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Minhas novelas" };

export default function MinhasNovelas() {
  const minhas = novelas.filter((n) => n.criador.handle === "universodafeira");
  return (
    <main className="pb-6">
      <CabecalhoStudio titulo="Novelas" />
      <ul className="mt-4 grid gap-3 px-4">
        {minhas.map((n, i) => (
          <li key={n.slug}>
            <Link href={`/studio/novelas/${n.slug}`} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-2">
              <Image src={n.capa} alt="" width={160} height={160} className="size-[84px] rounded-xl object-cover" />
              <div className="flex-1"><p className="text-[19px] font-bold">{n.titulo}</p><p className="text-[13px] text-muted">{n.genero} • {n.episodios} episódios</p></div>
              <span className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${i === 0 ? "border-success bg-success-bg text-success" : "border-border text-muted"}`}>{i === 0 ? "Publicada" : "Rascunho"}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 px-4"><Botao href="/studio/novelas/nova">Nova novela</Botao></div>
    </main>
  );
}
