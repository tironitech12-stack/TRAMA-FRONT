import { Cabecalho, LinhaNovela } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Seguindo" };

export default function Seguindo() {
  return (
    <main>
      <Cabecalho titulo="Seguindo" />
      <p className="px-4 pt-4 text-muted">Criadores e novelas que você segue.</p>
      <ul className="mt-3 grid gap-3 px-4 pb-6">
        {novelas.slice(0, 2).map((n) => (<li key={n.slug}><LinhaNovela n={n} /></li>))}
      </ul>
    </main>
  );
}
