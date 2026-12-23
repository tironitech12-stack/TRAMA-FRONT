"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, Lock, QrCode } from "lucide-react";
import { Botao } from "@/componentes/ui";

type P = { slug: string; titulo: string; capa: string; plano: "episodio" | "temporada"; ep: number; total: number; precoCentavos: number; precoTexto: string };

export function Pagamento(p: P) {
  const [metodo, setMetodo] = useState<"pix" | "cartao">("pix");
  const [enviando, setEnviando] = useState(false);
  const router = useRouter();
  const descricao = p.plano === "temporada" ? `Temporada completa • ${p.total} episódios` : `Episódio ${String(p.ep).padStart(2, "0")}`;

  function pagar() {
    setEnviando(true);
    // Pagamento simulado: registra a compra localmente. Trocar pelo backend (Pix: QR + confirmação por webhook).
    const salvo = JSON.parse(localStorage.getItem("trama:comprados") ?? "[]") as string[];
    salvo.push(p.plano === "temporada" ? `${p.slug}:*` : `${p.slug}:${p.ep}`);
    localStorage.setItem("trama:comprados", JSON.stringify(salvo));
    router.push(`/pagamento/${p.slug}/aprovado?plano=${p.plano}&ep=${p.ep}&metodo=${metodo}`);
  }

  const opcao = (ativo: boolean) => `flex min-h-[68px] cursor-pointer items-center gap-4 rounded-2xl border px-4 ${ativo ? "border-brand bg-brand-soft/30" : "border-border"}`;

  return (
    <div className="px-4 pb-8 pt-4">
      <section aria-label="Resumo do item" className="flex gap-4 rounded-3xl border border-border bg-surface p-3">
        <Image src={p.capa} alt={`Capa de ${p.titulo}`} width={180} height={180} className="size-[148px] shrink-0 rounded-2xl object-cover" />
        <div className="flex min-w-0 flex-col justify-between py-1">
          <div>
            <h2 className="text-[24px] font-bold leading-7">{p.titulo}</h2>
            <p className="mt-1 text-[16px] text-muted">{descricao}</p>
          </div>
          <div className="border-t border-border pt-2">
            <p className="text-[14px] text-muted">Total</p>
            <p className="text-[30px] font-extrabold leading-8">{p.precoTexto}</p>
          </div>
        </div>
      </section>

      <fieldset className="mt-6 grid gap-3">
        <legend className="mb-3 text-[24px] font-bold">Como deseja pagar?</legend>
        <label className={opcao(metodo === "pix")}>
          <input type="radio" name="metodo" checked={metodo === "pix"} onChange={() => setMetodo("pix")} className="size-6 accent-brand" />
          <QrCode size={30} /> <span className="text-[19px] font-semibold">Pix</span>
        </label>
        <label className={opcao(metodo === "cartao")}>
          <input type="radio" name="metodo" checked={metodo === "cartao"} onChange={() => setMetodo("cartao")} className="size-6 accent-brand" />
          <CreditCard size={30} /> <span className="text-[19px] font-semibold">Cartão de crédito</span>
        </label>
      </fieldset>

      <section aria-label="Resumo do pedido" className="mt-5 rounded-2xl border border-border bg-surface p-4">
        <h3 className="text-[20px] font-bold">Resumo do pedido</h3>
        <div className="mt-3 flex justify-between text-[18px]"><span>Subtotal</span><span>{p.precoTexto}</span></div>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-[24px] font-extrabold"><span>Total</span><span>{p.precoTexto}</span></div>
      </section>

      <Botao onClick={pagar} disabled={enviando} className="mt-6">
        {metodo === "pix" ? <QrCode size={26} /> : <CreditCard size={26} />}
        {metodo === "pix" ? `Gerar Pix de ${p.precoTexto}` : `Pagar ${p.precoTexto}`}
      </Botao>
      <p className="mt-3 flex items-center justify-center gap-2 text-[17px] text-muted"><Lock size={18} className="text-brand-text" /> Pagamento seguro</p>
      <p className="mt-3 text-center text-[12px] text-muted">Pagamento simulado nesta demonstração. Reembolso: 7 dias, se nenhum episódio comprado foi assistido (a validar).</p>
    </div>
  );
}
