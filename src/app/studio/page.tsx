import Link from "next/link";
import { TopoPagina } from "@/componentes/ui";
import { formataNumero, formataReais, novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Studio" };

export default function Studio() {
  const minhas = novelas.filter((n) => n.criador.handle === "luzdacena");
  const views = minhas.reduce((s, n) => s + n.visualizacoes, 0);
  return (
    <main className="pb-10">
      <TopoPagina titulo="Studio" voltar="/conta" />
      <div className="px-4 pt-4">
        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Visualizações", formataNumero(views)],
            ["Seguidores", formataNumero(minhas[0].seguidores)],
            ["Ganhos do mês", formataReais(184230)],
          ].map(([t, v]) => (
            <div key={t} className="rounded-xl border border-border bg-surface p-3">
              <dt className="text-[11px] text-muted">{t}</dt>
              <dd className="text-base font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mb-2 mt-6 text-xl font-bold">Minhas novelas</h2>
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
          {minhas.map((n) => (
            <li key={n.slug} className="flex min-h-14 items-center justify-between px-4">
              <Link href={`/novela/${n.slug}`}>{n.titulo}</Link>
              <span className="text-[13px] text-success">Publicada</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-muted">
          Criar novela, roteiro, geração de episódios, audiência e saques: ver docs/plano/05-studio.md (a construir).
        </p>
      </div>
    </main>
  );
}
