import { NotificacoesLista } from "@/componentes/NotificacoesLista";
import { Cabecalho } from "@/componentes/ui";

export const metadata = { title: "Notificações" };

export default function Notificacoes() {
  return (
    <main>
      <Cabecalho titulo="Notificações" voltar="/" direita={<span className="pr-3 text-[14px] font-semibold text-brand-text">Marcar todas como lidas</span>} />
      <NotificacoesLista />
    </main>
  );
}
