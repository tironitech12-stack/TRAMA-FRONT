import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { Verificar } from "./Verificar";

export const metadata = { title: "Verificar e-mail", robots: { index: false } };

/** ESP-25 — Verificar e-mail. */
export default function VerificarEmail() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco />
      <Aguarde>
        <Verificar />
      </Aguarde>
    </main>
  );
}
