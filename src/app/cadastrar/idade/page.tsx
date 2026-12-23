import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { Idade } from "./Idade";

export const metadata = { title: "Sua idade" };

/** ESP-23 — Verificação de idade e conta de menor. */
export default function PaginaIdade() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco />
      <Aguarde>
        <Idade />
      </Aguarde>
    </main>
  );
}
