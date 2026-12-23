import { Aguarde } from "@/componentes/Aguarde";
import { Generos } from "./Generos";

export const metadata = { title: "Seus gêneros" };

/** ESP-08 — Escolha de gêneros favoritos. */
export default function PaginaGeneros() {
  return (
    <Aguarde>
      <Generos />
    </Aguarde>
  );
}
