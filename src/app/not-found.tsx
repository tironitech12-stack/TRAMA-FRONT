import { Botao } from "@/componentes/ui";

export default function NaoEncontrado() {
  return (
    <main className="px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Não encontramos esta página</h1>
      <p className="mt-2 text-muted">O endereço pode ter mudado ou a novela foi retirada.</p>
      <Botao href="/" className="mt-5">Voltar ao início</Botao>
    </main>
  );
}
