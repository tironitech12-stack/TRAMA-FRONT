import { Aguarde } from "@/componentes/Aguarde";
import { CabecalhoFoco } from "@/componentes/formulario";
import { FormCadastro } from "./FormCadastro";

export const metadata = { title: "Criar conta" };

/** ESP-04 — Cadastro. */
export default function Cadastrar() {
  return (
    <main className="px-5 pb-10 pt-2">
      <CabecalhoFoco voltar="/bem-vindo" />
      <Aguarde>
        <FormCadastro />
      </Aguarde>
    </main>
  );
}
