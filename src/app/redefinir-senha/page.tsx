import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { FormRedefinir } from "./FormRedefinir";

export const metadata = { title: "Nova senha", robots: { index: false } };

/** ESP-07 — Redefinir senha. */
export default function RedefinirSenha() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco voltar="/entrar" />
      <Aguarde>
        <FormRedefinir />
      </Aguarde>
    </main>
  );
}
