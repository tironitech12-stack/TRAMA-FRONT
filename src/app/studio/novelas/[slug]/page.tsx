import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, EllipsisVertical, GripVertical, Pencil, Play, Plus } from "lucide-react";
import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoStudio } from "@/componentes/ui";
import { achaNovela, novelas } from "@/lib/mocks/dados";

export function generateStaticParams() {
  return novelas.map((n) => ({ slug: n.slug }));
}

const eps = [
  { n: "01", t: "A feira abriu", img: "/img/ep01.jpg", d: "02:14", st: "pub", v: "124,5 mil visualizações" },
  { n: "02", t: "A cliente misteriosa", img: "/img/ep02.jpg", d: "02:36", st: "pub", v: "98,2 mil visualizações" },
  { n: "08", t: "O troco errado", img: "/img/ep08.jpg", d: "02:48", st: "pub", v: "76,9 mil visualizações" },
  { n: "09", t: "O cliente voltou", img: "/img/ep09.jpg", d: "02:50", st: "agenda", v: "Agendado para 02 de fev, 19:00" },
  { n: "10", t: "O sumiço da balança", img: "/img/ep10.jpg", d: "03:11", st: "rasc", v: "—" },
] as const;

async function Conteudo({ params }: Pick<PageProps<"/studio/novelas/[slug]">, "params">) {
  const { slug } = await params;
  const n = achaNovela(slug);
  if (!n) notFound();
  return (
    <main className="pb-6">
      <CabecalhoStudio titulo={n.titulo} voltar="/studio/novelas" />
      <div className="flex gap-4 px-4 pt-4">
        <Image src={n.capa} alt={`Capa de ${n.titulo}`} width={240} height={240} className="size-[132px] shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0">
          <h2 className="text-[26px] font-bold leading-8">{n.titulo}</h2>
          <p className="mt-1 text-[15px] leading-5 text-muted">{n.sinopse.slice(0, 80)}…</p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-success bg-success-bg px-3 py-1 text-[14px] font-semibold text-success"><Play size={14} fill="currentColor" /> Publicada</span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_1fr] gap-3 px-4">
        <label className="sr-only" htmlFor="temp">Temporada</label>
        <select id="temp" className="min-h-12 rounded-xl border border-border bg-transparent px-4 text-[17px]"><option>Temporada 1</option></select>
        <button className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand text-[17px] font-bold"><Plus size={20} /> Episódio</button>
      </div>
      <div role="tablist" aria-label="Seções" className="mt-4 flex border-b border-border">
        {["Episódios", "Detalhes", "Monetização"].map((a, i) => (
          <span key={a} role="tab" aria-selected={i === 0} className={`relative flex-1 py-3 text-center text-[18px] font-semibold ${i === 0 ? "text-[#b79cff]" : "text-muted"}`}>
            {a}{i === 0 && <span className="absolute inset-x-8 bottom-0 h-[3px] rounded-full bg-brand" />}
          </span>
        ))}
      </div>
      <ul className="mt-3 grid gap-2 px-3">
        {eps.map((e) => (
          <li key={e.n} className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-2">
            <GripVertical size={22} className="shrink-0 text-muted" aria-hidden="true" />
            <div className="relative shrink-0">
              <Image src={e.img} alt="" width={327} height={136} className="h-[68px] w-[104px] rounded-lg object-cover" />
              <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[11px] font-bold">{e.d}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-muted">Ep. {e.n}</p>
              <p className="truncate text-[16px] font-bold">{e.t}</p>
              <p className="flex items-center gap-1 truncate text-[12px] text-muted">{e.st === "agenda" ? <Calendar size={12} /> : <Play size={12} />} {e.v}</p>
            </div>
            <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[12px] font-semibold ${e.st === "pub" ? "border-success bg-success-bg text-success" : e.st === "agenda" ? "border-brand text-[#b79cff]" : "border-border text-muted"}`}>
              {e.st === "rasc" && <Pencil size={12} />}{e.st === "pub" ? "Publicada" : e.st === "agenda" ? "Agendado" : "Rascunho"}
            </span>
            <button aria-label={`Mais opções do episódio ${e.n}`} className="flex size-9 shrink-0 items-center justify-center"><EllipsisVertical size={20} /></button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function PaginaStudioNovela(props: PageProps<"/studio/novelas/[slug]">) {
  return <Aguarde><Conteudo params={props.params} /></Aguarde>;
}
