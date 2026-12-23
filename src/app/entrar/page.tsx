import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { FormEntrar } from "./FormEntrar";

export const metadata = { title: "Entrar" };

/** ESP-03 — Login. */
export default function Entrar() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco voltar="/" />
      <Aguarde>
        <FormEntrar />
      </Aguarde>
    </main>
  );
}
