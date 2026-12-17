import { CabecalhoStudio } from "@/componentes/ui";

export const metadata = { title: "Ganhos" };

export default function Pagina() {
  return (
    <main>
      <CabecalhoStudio titulo="Ganhos" />
      <p className="px-4 pt-5 text-[17px] leading-7 text-muted">Receita por novela, taxa da plataforma e saques entram aqui quando o backend estiver conectado.</p>
    </main>
  );
}
