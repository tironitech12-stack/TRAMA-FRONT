import Image from "next/image";
import Link from "next/link";
import { CabecalhoStudio } from "@/componentes/ui";
import { formataNumero, formataReais, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Studio" };

export default function Studio() {
  const minhas = novelas.filter((n) => n.criador.handle === "universodafeira");
  return (
    <main className="pb-6">
      <CabecalhoStudio titulo="Studio" />
      <dl className="grid grid-cols-3 gap-2 px-4 pt-4 text-center">
        {[["Visualizações", formataNumero(155500)], ["Seguidores", formataNumero(18400)], ["Ganhos do mês", formataReais(184230)]].map(([t, v]) => (
          <div key={t} className="rounded-2xl border border-border bg-surface p-3">
            <dt className="text-[12px] text-muted">{t}</dt>
            <dd className="text-[19px] font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex items-baseline justify-between px-4">
        <h2 className="text-[22px] font-bold">Minhas novelas</h2>
        <Link href="/studio/novelas" className="text-[14px] font-semibold text-brand-text">Ver todas</Link>
      </div>
      <ul className="mt-3 grid gap-3 px-4">
        {minhas.map((n) => (
          <li key={n.slug}>
            <Link href={`/studio/novelas/${n.slug}`} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-2">
              <Image src={n.wide} alt="" width={327} height={136} className="h-[72px] w-[116px] rounded-xl object-cover" />
              <div className="flex-1"><p className="text-[18px] font-bold">{n.titulo}</p><p className="text-[13px] text-muted">{n.episodios} episódios</p></div>
              <span className="rounded-full border border-success bg-success-bg px-3 py-1 text-[13px] font-semibold text-success">Publicada</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/studio/comecar" className="mx-4 mt-6 flex min-h-14 items-center justify-center rounded-2xl border border-border text-[17px] font-semibold">Configurar meu canal (etapa 1 de 3)</Link>
    </main>
  );
}
