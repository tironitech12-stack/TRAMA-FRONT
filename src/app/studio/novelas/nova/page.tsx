import { FileText } from "lucide-react";
import { FormNovela } from "@/componentes/FormNovela";
import { CabecalhoStudio } from "@/componentes/ui";

export const metadata = { title: "Nova novela" };

export default function NovaNovela() {
  return (
    <main>
      <CabecalhoStudio />
      <div className="flex items-center justify-between px-2 pt-3">
        <h1 className="pl-2 text-[30px] font-bold">Nova novela</h1>
        <span className="mr-2 flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 text-[16px]"><FileText size={20} /> Rascunho</span>
      </div>
      <FormNovela />
    </main>
  );
}
