import { Cabecalho } from "@/componentes/ui";

export const metadata = { title: "Termos e privacidade" };

export default function Pagina() {
  return (
    <main>
      <Cabecalho titulo="Termos e privacidade" voltar="/conta" />
      <p className="px-4 pt-5 text-[17px] leading-7 text-muted">Texto provisório. Os termos de uso, a política de privacidade, a classificação indicativa e a rotulagem de conteúdo de IA precisam ser redigidos e validados com advogado antes do lançamento.</p>
    </main>
  );
}
