import { Cabecalho } from "@/componentes/ui";

export const metadata = { title: "Compras" };

export default function Pagina() {
  return (
    <main>
      <Cabecalho titulo="Compras" voltar="/conta" />
      <p className="px-4 pt-5 text-[17px] leading-7 text-muted">Você ainda não tem compras. Quando comprar episódios ou temporadas, elas aparecem aqui.</p>
    </main>
  );
}
