import { TopoPagina } from "@/componentes/ui";

export const metadata = { title: "Política de privacidade" };

export default function Pagina() {
  return (
    <main>
      <TopoPagina titulo="Política de privacidade" voltar="/conta" />
      <p className="px-4 pt-5 text-muted">
        Texto provisório. O conteúdo jurídico deste documento precisa ser redigido e validado com advogado antes do lançamento.
      </p>
    </main>
  );
}
