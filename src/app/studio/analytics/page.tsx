import { CabecalhoStudio } from "@/componentes/ui";

export const metadata = { title: "Analytics" };

export default function Pagina() {
  return (
    <main>
      <CabecalhoStudio titulo="Analytics" />
      <p className="px-4 pt-5 text-[17px] leading-7 text-muted">Visualizações, retenção por episódio e origem do público entram aqui quando o backend estiver conectado.</p>
    </main>
  );
}
