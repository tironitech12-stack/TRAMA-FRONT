import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { FormRecuperar } from "./FormRecuperar";

export const metadata = { title: "Recuperar senha" };

/** ESP-05/06 — Esqueceu a senha (modelo 03) e e-mail enviado. */
export default function Recuperar() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco voltar="/entrar" />
      <Aguarde>
        <FormRecuperar />
      </Aguarde>
    </main>
  );
}
