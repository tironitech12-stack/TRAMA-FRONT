import { Botao, CartaoNovela, TopoPagina } from "@/componentes/ui";
import { novelas } from "@/lib/mocks/dados";

export const metadata = { title: "Minha lista" };

export default function MinhaLista() {
  const salvas = novelas.slice(1, 3); // mock
  return (
    <main>
      <TopoPagina titulo="Minha lista" />
      {salvas.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="text-muted">Você ainda não salvou nenhuma novela.</p>
          <Botao href="/explorar" className="mt-4">
            Explorar novelas
          </Botao>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-3 px-4 py-4">
          {salvas.map((n) => (
            <li key={n.slug}>
              <CartaoNovela novela={n} largura="w-full" />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
