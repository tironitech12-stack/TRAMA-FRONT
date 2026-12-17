import { Botao, TopoPagina } from "@/componentes/ui";
import { PREMIUM_ANO_CENTAVOS, PREMIUM_MES_CENTAVOS, formataReais } from "@/lib/mocks/dados";

export const metadata = { title: "Premium" };

export default function Premium() {
  return (
    <main>
      <TopoPagina titulo="TRAMA Premium" voltar="/conta" />
      <div className="px-4 pt-5">
        <p className="text-premium font-bold">Assista a tudo, sem pagar episódio por episódio.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
          <li>Todos os episódios de todas as novelas</li>
          <li>Sem anúncios</li>
          <li>Novos episódios assim que saem</li>
        </ul>
        <div className="mt-5 grid gap-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="font-bold">Mensal</p>
            <p className="text-2xl font-extrabold">{formataReais(PREMIUM_MES_CENTAVOS)}<span className="text-[13px] font-normal text-muted"> por mês</span></p>
            <Botao className="mt-3 w-full">Assinar mensal</Botao>
          </div>
          <div className="rounded-xl border border-premium bg-surface p-4">
            <p className="font-bold">Anual</p>
            <p className="text-2xl font-extrabold">{formataReais(PREMIUM_ANO_CENTAVOS)}<span className="text-[13px] font-normal text-muted"> por ano</span></p>
            <p className="text-[13px] text-muted">Equivale a {formataReais(Math.round(PREMIUM_ANO_CENTAVOS / 12))} por mês.</p>
            <Botao className="mt-3 w-full">Assinar anual</Botao>
          </div>
        </div>
        <p className="mt-4 text-[11px] text-muted">
          A assinatura renova sozinha no mesmo valor. Você cancela quando quiser em Conta → Assinatura, em até 2 toques. Valores de demonstração (◆ a decidir).
        </p>
      </div>
    </main>
  );
}
